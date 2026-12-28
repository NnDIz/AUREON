cmake_minimum_required(VERSION 3.24)

project(AUREON VERSION 0.3.0 DESCRIPTION "AUREON — Universal Windows Control Center" LANGUAGES CXX)

if(NOT WIN32)
    message(FATAL_ERROR "AUREON currently targets Windows only.")
endif()

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

set(WEBVIEW2_SDK_DIR "" CACHE PATH "Path to the extracted Microsoft.Web.WebView2 NuGet package")
if(NOT WEBVIEW2_SDK_DIR)
    message(FATAL_ERROR "Set WEBVIEW2_SDK_DIR to the Microsoft.Web.WebView2 package directory.")
endif()

set(WEBVIEW2_INCLUDE_DIR "${WEBVIEW2_SDK_DIR}/build/native/include")
set(WEBVIEW2_LOADER_LIB "${WEBVIEW2_SDK_DIR}/build/native/x64/WebView2LoaderStatic.lib")

if(NOT EXISTS "${WEBVIEW2_INCLUDE_DIR}/WebView2.h")
    message(FATAL_ERROR "WebView2.h not found under ${WEBVIEW2_INCLUDE_DIR}")
endif()
if(NOT EXISTS "${WEBVIEW2_LOADER_LIB}")
    message(FATAL_ERROR "WebView2LoaderStatic.lib not found under ${WEBVIEW2_LOADER_LIB}")
endif()

add_executable(aureon WIN32
    src/main.cpp
    src/system_info.cpp
)
target_include_directories(aureon PRIVATE "${WEBVIEW2_INCLUDE_DIR}" "${CMAKE_SOURCE_DIR}/src")
target_link_libraries(aureon PRIVATE "${WEBVIEW2_LOADER_LIB}" ole32 user32 advapi32)

add_custom_command(TARGET aureon POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_directory
        "${CMAKE_SOURCE_DIR}/ui"
        "$<TARGET_FILE_DIR:aureon>/ui"
    COMMENT "Copying AUREON web interface"
)
