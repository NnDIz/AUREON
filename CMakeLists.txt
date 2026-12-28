cmake_minimum_required(VERSION 3.24)

project(AUREON VERSION 0.1.0 DESCRIPTION "AUREON — Universal Windows Control Center" LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

find_package(Qt6 6.5 REQUIRED COMPONENTS Quick)
qt_standard_project_setup(REQUIRES 6.5)

qt_add_executable(aureon src/main.cpp)

qt_add_qml_module(aureon
    URI Aureon
    VERSION 1.0
    QML_FILES src/ui/Main.qml
)

target_link_libraries(aureon PRIVATE Qt6::Quick)

if(WIN32)
    set_target_properties(aureon PROPERTIES WIN32_EXECUTABLE TRUE)
endif()
