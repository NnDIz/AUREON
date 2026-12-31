cmake_minimum_required(VERSION 3.24)

project(AUREON VERSION 0.19.0 DESCRIPTION "AUREON — Universal Windows Control Center" LANGUAGES C CXX)

set(CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>")

if(NOT WIN32)
    message(FATAL_ERROR "AUREON currently targets Windows only.")
endif()

set(CMAKE_C_STANDARD 99)
set(CMAKE_C_STANDARD_REQUIRED ON)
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

set(SQLITE3_AMALGAMATION_DIR "" CACHE PATH "Path to the extracted SQLite amalgamation directory")
if(NOT SQLITE3_AMALGAMATION_DIR)
    include(FetchContent)
    FetchContent_Declare(sqlite3
        URL https://www.sqlite.org/2025/sqlite-amalgamation-3500400.zip
        DOWNLOAD_EXTRACT_TIMESTAMP TRUE
    )
    FetchContent_GetProperties(sqlite3)
    if(NOT sqlite3_POPULATED)
        FetchContent_Populate(sqlite3)
    endif()

    if(EXISTS "${sqlite3_SOURCE_DIR}/sqlite3.c")
        set(SQLITE3_AMALGAMATION_DIR "${sqlite3_SOURCE_DIR}")
    elseif(EXISTS "${sqlite3_SOURCE_DIR}/sqlite-amalgamation-3500400/sqlite3.c")
        set(SQLITE3_AMALGAMATION_DIR "${sqlite3_SOURCE_DIR}/sqlite-amalgamation-3500400")
    else()
        message(FATAL_ERROR "Could not locate sqlite3.c in the downloaded SQLite amalgamation.")
    endif()
endif()

if(NOT EXISTS "${SQLITE3_AMALGAMATION_DIR}/sqlite3.c")
    message(FATAL_ERROR "SQLITE3_AMALGAMATION_DIR must contain sqlite3.c and sqlite3.h.")
endif()

add_library(sqlite3 STATIC "${SQLITE3_AMALGAMATION_DIR}/sqlite3.c")
target_include_directories(sqlite3 PUBLIC "${SQLITE3_AMALGAMATION_DIR}")
target_compile_definitions(sqlite3 PRIVATE SQLITE_THREADSAFE=1 SQLITE_DEFAULT_MEMSTATUS=0 SQLITE_OMIT_LOAD_EXTENSION=1 SQLITE_DQS=0)

add_executable(aureon WIN32
    src/main.cpp
    src/activity_control.cpp
    src/system_info.cpp
    src/database.cpp
    src/process_monitor.cpp
    src/startup_manager.cpp
    src/task_scheduler_manager.cpp
    src/service_manager.cpp
    src/app_control.cpp
    src/file_manager.cpp
    src/personalization_manager.cpp
    src/power_manager.cpp
    src/maintenance_manager.cpp
)
target_include_directories(aureon PRIVATE "${WEBVIEW2_INCLUDE_DIR}" "${CMAKE_SOURCE_DIR}/src")
target_link_libraries(aureon PRIVATE
    "${WEBVIEW2_LOADER_LIB}"
    sqlite3
    ole32
    oleaut32
    taskschd
    bcrypt
    user32
    advapi32
    psapi
    rstrtmgr
    shell32
    comdlg32
    powrprof
    iphlpapi
    ws2_32
    uuid
)

add_custom_command(TARGET aureon POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        "${CMAKE_SOURCE_DIR}/tools/AUREON-Updater.ps1"
        "$<TARGET_FILE_DIR:aureon>/AUREON-Updater.ps1"
    COMMAND ${CMAKE_COMMAND} -E copy_directory
        "${CMAKE_SOURCE_DIR}/ui"
        "$<TARGET_FILE_DIR:aureon>/ui"
    COMMENT "Copying AUREON web interface"
)
