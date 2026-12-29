#pragma once
#include <string>

namespace aureon::vault {
    std::wstring StatusJson();
    std::wstring Initialize();
    std::wstring Unlock();
    void Lock();
    std::wstring ListJson();
    std::wstring GetJson(const std::wstring& id);
    std::wstring Save(const std::wstring& id, const std::wstring& payloadJson);
    std::wstring Remove(const std::wstring& id);
    void Shutdown();
}
