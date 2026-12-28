# AUREON Converter — Specification

## Purpose

The Converter is a standalone AUREON workspace for local file conversion, structured-data transformation and unit conversion. It should cover common everyday formats while making unsupported codecs and lossy operations explicit.

## User experience

- Drag-and-drop files and folders, plus a file picker.
- Choose a conversion category, source format and target format.
- Show a live capability check before accepting a job.
- Queue multiple files and folders; allow per-file overrides.
- Provide progress, estimated/elapsed time when measurable, cancellation and clear error details.
- Choose output folder, filename pattern and collision behavior.
- Keep a searchable local history with source, output, adapter, settings, result and timestamp. Never store file contents in history.
- Provide presets for common tasks and a settings panel for quality, bitrate, resolution, sample rate and metadata options where applicable.
- Preview only when safe and supported; preview must not modify source files.

## Initial format scope

### Images
- PNG, JPEG/JPG, WEBP, BMP, ICO.
- Controls: dimensions, scaling mode, quality for lossy formats, transparency handling and metadata preservation.
- Warn when transparency is lost or conversion is lossy.
- **Background removal:** isolate the foreground subject and export with a transparent alpha channel, preferably as PNG or WEBP when supported.
- Provide automatic subject detection plus manual refine/restore/erase tools for edges, hair, fur and semi-transparent objects.
- Show a checkerboard transparency preview and allow a solid-color preview background without baking it into the exported image.
- Keep original dimensions by default; allow optional crop, padding and edge feathering.
- Background removal may use a local segmentation model/backend. It must be opt-in, disclose model/runtime and hardware requirements, and never upload the image to a cloud service.
- Preserve the original file. If segmentation confidence is low or the subject is ambiguous, show the result for manual correction rather than claiming perfect extraction.

### Audio
- MP3, WAV, FLAC, OGG.
- Controls: bitrate/quality, sample rate, channels and metadata.
- Clearly label lossy and lossless conversions. Converting a lossy source to a lossless target does not restore lost quality.

### Video
- MP4, MKV, MOV, WEBM.
- Controls: container, video/audio codec, resolution, frame rate, bitrate/quality and audio track.
- Show an estimated output size only when a reliable estimate is available.
- Codec availability and redistribution licensing must be checked before bundling a backend.

### Documents and text
- PDF, TXT, DOCX, HTML, Markdown.
- Distinguish format conversion from document rendering. Preserve layout only where the selected adapter can reasonably support it.
- Warn when fonts, embedded media, forms, macros, comments or complex formatting may be lost.
- Do not execute macros or active document content.

### Archives
- ZIP, 7Z, TAR, GZIP.
- Support create and extract operations as distinct actions.
- Before extraction, show the target path and reject path traversal, absolute paths and unsafe links.
- Protect against archive bombs with configurable file-count, expanded-size and nesting limits.
- Do not delete source archives by default.

### Structured data
- JSON, XML, CSV, YAML.
- Validate syntax before conversion.
- Allow CSV delimiter, quote, encoding and header settings.
- Report type coercion, missing values, duplicate keys and data that cannot be represented in the target format.
- Never silently discard fields.

### Units and values
- Length, area, volume, mass, temperature, speed, time, pressure, energy, power, data size and data transfer rates.
- Use explicit unit systems and correct conversion formulas. Temperature requires affine conversion, not a simple multiplier.
- Show precision and rounding. Distinguish decimal SI units (kB, MB, GB) from binary IEC units (KiB, MiB, GiB).

## Quality enhancement and compression

Quality controls are a first-class part of conversion jobs, not a promise that every source can be improved. The UI must distinguish **preserving quality**, **reducing quality/size**, and **attempting enhancement**.

### Shared controls and presets
- Offer three clear presets where the selected adapter supports them: **Maximum quality**, **Balanced**, and **Smallest size**. Show the actual output settings each preset selects; do not imply one universal setting works for every format.
- Provide an advanced mode with the relevant codec-specific controls: quality factor, target bitrate, resolution, frame rate, sample rate, channels, chroma/subsampling options and compression level.
- A manual quality/size control may be shown only when the adapter can map it to a meaningful setting. Explain that the relationship between slider position, output size and perceived quality is format/codec dependent.
- Where possible, show source properties, selected output properties and an estimated size range. Label estimates as estimates and never invent a quality score.
- Preserve the original by default. Allow side-by-side preview or before/after comparison when a safe preview pipeline exists.

### Image enhancement and compression
- Support ordinary resizing/upscaling and downscaling with selectable interpolation/resampling methods where available.
- Offer compression/quality settings for lossy output formats and lossless optimization for formats such as PNG where the backend supports it.
- Optional enhancement filters may include denoise, deblur, sharpening and contrast/color correction. Each must be independently toggleable and previewable where practical.
- AI-assisted super-resolution or restoration may be offered as an optional adapter, clearly labelled as **AI-estimated reconstruction**. It can invent plausible texture/details and cannot recover the true original detail from a small or blurred source.
- Never silently apply sharpening, denoising, face restoration or AI enhancement. Show whether processing is conventional or AI-based and disclose any model/runtime dependency.

### Video quality and compression
- Offer target resolution, frame rate, video/audio codec, bitrate or quality-based encoding, audio track selection and container options when supported.
- Include a size-oriented mode and a quality-oriented mode. Explain that lower bitrate, resolution or frame rate can reduce size while also reducing detail or motion smoothness.
- Optional filters: denoise, sharpen and color adjustment, with conservative defaults and preview where feasible.
- Do not claim that upscaling low-resolution video restores genuine captured detail. AI video enhancement, if later supported, must be a separate opt-in adapter with explicit hardware/runtime requirements.

### Audio quality and compression
- Expose codec-appropriate bitrate/quality, sample rate, bit depth and channel settings.
- Offer normalization and optional noise reduction only when supported by the selected backend.
- Clearly identify lossy encoders. Re-encoding a lossy source at a higher bitrate or converting it to WAV/FLAC does not restore information already discarded.

### PDF and document optimization
- Offer PDF optimization such as image downsampling/recompression, font handling and metadata removal only when the selected adapter supports each operation.
- Show a preview or report of expected trade-offs. Warn that aggressive image downsampling can reduce readability and that flattening can remove searchable text, forms, layers, links or accessibility structure.
- Never describe a document conversion as lossless unless the adapter can substantiate that claim.

### Honest capability rules
- Do not label a result “improved” solely because its pixel dimensions, bitrate or file size increased.
- Upscaling changes dimensions; it does not recreate verifiable source detail. AI enhancement generates an estimate, not recovered truth.
- Increasing an MP3/AAC bitrate or converting it to a lossless container cannot reverse prior lossy compression.
- Compression and enhancement are separate operations. A smaller file is not necessarily lower quality, and a larger file is not necessarily higher quality.
- The adapter must report the settings actually applied, any skipped operations, warnings and output properties. If a control is unsupported, disable it with an explanation instead of silently ignoring it.

## Processing architecture

- A job manager owns queue state, cancellation tokens, progress events and concurrency limits.
- A format adapter registry declares input/output formats, dependencies, limits, supported controls and metadata behavior.
- Heavy work runs on worker threads or isolated helper processes, never on the WebView UI thread.
- Adapters return structured results and typed errors; they do not write arbitrary UI messages.
- External utilities, if used, are launched with structured argument arrays, fixed executable paths and restricted working directories. Never concatenate user-controlled strings into a shell command.
- Each adapter must have unit and integration tests using valid, malformed, oversized and adversarial sample files.

## Safety and privacy

- Process files locally by default. No cloud upload or remote conversion service.
- Preserve original files. Write to a user-selected output folder and never overwrite the source by default.
- Validate canonical paths and prevent output from escaping the selected destination.
- Detect filename collisions and ask before replacing an existing output.
- Enforce input-size, output-size, processing-time and concurrency limits.
- Treat all files as untrusted. Do not execute macros, scripts, embedded active content or archive payloads.
- Do not silently follow symlinks or reparse points outside the selected folder.
- Keep temporary files in a dedicated per-job directory; clean them on success, cancellation and failure where safe.
- Logs and history contain metadata only, never document text, media contents or sensitive embedded metadata.
- For encrypted/password-protected files, request the password only when required, keep it in memory briefly and never log or persist it.

## Dependencies and licensing

- Prefer maintained libraries with clear redistribution terms.
- Before shipping a codec or utility, review its license, patent/codec implications where relevant, build configuration and redistribution obligations.
- FFmpeg, LibreOffice and archive tools are candidates, not assumed dependencies. Do not bundle them until licensing, packaging, security and update strategy are reviewed.
- A format must not appear as supported merely because its extension is recognized. The required adapter and backend must be installed and pass tests.

## Acceptance criteria

1. A user can queue multiple files, select an available conversion and see real progress.
2. Cancellation stops the job safely and leaves the original intact.
3. Output collisions are handled explicitly.
4. Unsupported formats and missing codecs are reported before execution.
5. Lossy conversion, metadata loss and document-layout limitations are disclosed.
6. Archive extraction blocks path traversal and enforces expansion limits.
7. Structured-data conversions report invalid input and lossy transformations.
8. Unit conversion tests cover rounding, temperature and SI/IEC data units.
9. No file content is uploaded remotely or written to logs/history.
10. The UI remains responsive during long-running jobs.
