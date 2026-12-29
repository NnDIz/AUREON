# Windows Personalization

## Desktop wallpaper — first native slice

AUREON reads and changes the current user's desktop wallpaper through the Windows SystemParametersInfoW API.

Implemented:
- Read the current wallpaper path with SPI_GETDESKWALLPAPER.
- Open the native Windows file picker for image selection.
- Apply BMP, JPG, JPEG and PNG files with SPI_SETDESKWALLPAPER.
- Update the user's persisted desktop setting and broadcast the change with SPIF_UPDATEINIFILE | SPIF_SENDCHANGE.
- Require an explicit confirmation in the UI and a confirmed: true native request.
- Validate the selected path, file existence, regular-file status, extension and MAX_PATH boundary before applying.
- Record a generic local event without storing the selected file path in the event journal.

The selected image remains at its original location. AUREON does not copy or delete it.

Not implemented in this slice:
- Wallpaper preview and image thumbnail.
- Slideshow management.
- Windows theme, accent, color-mode or transparency controls.
- Lock-screen image management.
- Multi-monitor per-display wallpaper assignment.
- Live wallpaper engine integration.

The UI and native bridge have been added, but actual Windows 10/11 runtime validation is still required. SystemParametersInfoW behavior may vary with policy restrictions and Windows edition/configuration; the UI reports native failures instead of claiming success.
