#define UNICODE
#define _UNICODE

#include <windows.h>
#include <wrl.h>
#include <WebView2.h>
#include <filesystem>
#include <string>

using Microsoft::WRL::Callback;
using Microsoft::WRL::ComPtr;

namespace {
    ComPtr<ICoreWebView2Controller> g_controller;
    ComPtr<ICoreWebView2> g_webView;

    std::wstring ToFileUrl(const std::filesystem::path& path)
    {
        std::wstring value = std::filesystem::absolute(path).wstring();
        for (auto& ch : value) if (ch == L'\\') ch = L'/';
        std::wstring url = L"file:///" + value;
        std::wstring escaped;
        escaped.reserve(url.size());
        for (const auto ch : url) {
            if (ch == L' ') escaped += L"%20";
            else escaped += ch;
        }
        return escaped;
    }

    void ResizeWebView(HWND hwnd)
    {
        if (!g_controller) return;
        RECT bounds{};
        GetClientRect(hwnd, &bounds);
        g_controller->put_Bounds(bounds);
    }

    LRESULT CALLBACK WindowProc(HWND hwnd, UINT message, WPARAM wParam, LPARAM lParam)
    {
        switch (message) {
        case WM_SIZE:
            ResizeWebView(hwnd);
            return 0;
        case WM_DESTROY:
            g_webView.Reset();
            g_controller.Reset();
            PostQuitMessage(0);
            return 0;
        default:
            return DefWindowProc(hwnd, message, wParam, lParam);
        }
    }

    void InitializeWebView(HWND hwnd)
    {
        const HRESULT result = CreateCoreWebView2EnvironmentWithOptions(
            nullptr, nullptr, nullptr,
            Callback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>(
                [hwnd](HRESULT envResult, ICoreWebView2Environment* environment) -> HRESULT {
                    if (FAILED(envResult) || !environment) return envResult;
                    return environment->CreateCoreWebView2Controller(
                        hwnd,
                        Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(
                            [hwnd](HRESULT controllerResult, ICoreWebView2Controller* controller) -> HRESULT {
                                if (FAILED(controllerResult) || !controller) return controllerResult;
                                g_controller = controller;
                                g_controller->get_CoreWebView2(&g_webView);
                                ResizeWebView(hwnd);
                                wchar_t executablePath[MAX_PATH]{};
                                GetModuleFileNameW(nullptr, executablePath, MAX_PATH);
                                const auto appDirectory = std::filesystem::path(executablePath).parent_path();
                                const auto page = ToFileUrl(appDirectory / L"ui" / L"index.html");
                                return g_webView->Navigate(page.c_str());
                            }).Get());
                }).Get());

        if (FAILED(result)) {
            MessageBoxW(hwnd,
                L"WebView2 could not be initialized. Install the Microsoft Edge WebView2 Runtime and restart AUREON.",
                L"AUREON — startup error", MB_ICONERROR | MB_OK);
        }
    }
}

int WINAPI wWinMain(HINSTANCE instance, HINSTANCE, PWSTR, int showCommand)
{
    const HRESULT comResult = CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
    if (FAILED(comResult)) return 1;

    const wchar_t CLASS_NAME[] = L"AUREON_MainWindow";
    WNDCLASSEXW wc{};
    wc.cbSize = sizeof(wc);
    wc.hInstance = instance;
    wc.lpfnWndProc = WindowProc;
    wc.lpszClassName = CLASS_NAME;
    wc.hCursor = LoadCursor(nullptr, IDC_ARROW);
    wc.hIcon = LoadIcon(nullptr, IDI_APPLICATION);
    wc.hbrBackground = reinterpret_cast<HBRUSH>(COLOR_WINDOW + 1);

    if (!RegisterClassExW(&wc)) {
        CoUninitialize();
        return 1;
    }

    HWND hwnd = CreateWindowExW(
        0, CLASS_NAME, L"AUREON — Universal Windows Control Center",
        WS_OVERLAPPEDWINDOW, CW_USEDEFAULT, CW_USEDEFAULT, 1440, 900,
        nullptr, nullptr, instance, nullptr);
    if (!hwnd) {
        CoUninitialize();
        return 1;
    }

    ShowWindow(hwnd, showCommand);
    UpdateWindow(hwnd);
    InitializeWebView(hwnd);

    MSG message{};
    while (GetMessageW(&message, nullptr, 0, 0) > 0) {
        TranslateMessage(&message);
        DispatchMessageW(&message);
    }

    CoUninitialize();
    return static_cast<int>(message.wParam);
}
