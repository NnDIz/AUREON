# AUREON Weather — specification

## Goal

A dedicated, detailed weather workspace for looking up practically any city worldwide. The user can search by city name, optionally narrow results by country/region, select the correct place, and inspect current conditions and forecasts. The module must never invent weather values or imply that a forecast is guaranteed.

## User experience

- Search by city or settlement name, with country and administrative region shown for disambiguation.
- Support Latin and localized names where the geocoding provider supports them.
- Show selected location, country/region, local date/time and last successful update.
- Current conditions: temperature, feels-like temperature, condition, relative humidity, pressure, cloud cover, visibility and UV index where available.
- Hourly forecast: temperature, feels-like temperature, condition, precipitation probability, precipitation amount/type, wind speed, gusts, wind direction and cloud cover.
- Daily forecast: minimum/maximum temperature, condition, precipitation probability and total, maximum wind speed/gusts, sunrise, sunset and daylight duration.
- Dedicated precipitation view/timeline and wind/gust details; clearly distinguish sustained wind from gusts.
- Saved/favorite cities, quick switching, recent searches and configurable units (°C/°F, km/h or m/s, mm/in, hPa).
- Manual refresh, loading/error/empty states, last-updated timestamp and cached last-known forecast when offline.
- Respect the selected city's timezone for hourly labels, sunrise and sunset; never use the PC timezone to label another city's local forecast.

## Data and provider strategy

- Use a real weather data provider with global geocoding and forecast coverage. Initial evaluation candidate: Open-Meteo Geocoding API plus Forecast API.
- Geocode the search string first; use returned coordinates, country, administrative region and timezone to identify the selected place. Do not send an unvalidated free-form city string as a location.
- Request only the fields needed by the UI. Candidate forecast fields include current temperature/apparent temperature/relative humidity/precipitation/weather code/cloud cover/pressure/wind speed/wind direction/wind gusts; hourly temperature/apparent temperature/precipitation probability/precipitation/rain/showers/snowfall/weather code/wind speed/wind direction/wind gusts/cloud cover/visibility/UV; daily minimum/maximum temperature/weather code/precipitation probability and sum/wind maximum and gust maximum/sunrise/sunset/daylight duration.
- Configure automatic timezone from the selected coordinates and preserve provider timestamps and units.
- Keep provider access behind a WeatherService adapter so the provider can be replaced without rewriting the UI.
- Check provider terms, attribution, rate limits, commercial-use rules and redistribution requirements before release. Do not assume a free tier permits commercial distribution.
- No API secret should be embedded in the UI. If a provider requires a secret, route requests through a suitable protected service or user-supplied configuration; do not ship a shared private key in the executable.
- Provide source/provider attribution in the weather screen.

## Accuracy and limitations

- "Any city" means worldwide search within the provider's geocoding and forecast coverage, not a guarantee that every tiny settlement or remote coordinate has observations.
- Forecast horizon and temporal resolution depend on provider coverage and endpoint limits. Show the actual available horizon rather than fabricating missing days or hours.
- Precipitation probability is not the same as expected precipitation amount. Display both separately when available.
- Wind gusts are not sustained wind speed. Label both distinctly and show units.
- Sunrise/sunset are calculated for the selected coordinates and local date. Handle polar day/night and unavailable values explicitly.
- Distinguish forecast data from observed/current conditions according to provider semantics. Show update time and timezone.
- Missing fields must render as unavailable, not zero.
- Explain that forecasts are estimates and can change.

## Architecture and privacy

- UI communicates through a typed WeatherService interface; no arbitrary native command execution.
- Network requests are limited to the configured provider endpoints and validated parameters.
- Set request timeouts, response-size limits, schema validation, retry/backoff and clear error handling.
- Cache recent responses locally with location, retrieval time, provider and expiry. Cached data must be visibly marked as cached/stale.
- Store favorites and unit preferences locally. Search history should be optional and clearable.
- Avoid collecting precise user location by default; city search is the primary workflow. Any automatic location feature must be opt-in and separately permissioned.
- Weather network access is an explicit exception to AUREON's local-first principle; no unrelated telemetry or user files are transmitted.

## Acceptance criteria

- Searching a major city in multiple continents returns disambiguated results and the correct local timezone.
- Selecting a city shows real provider-backed current, hourly and daily data.
- Rain/snow probability and amounts, sustained wind and gusts, sunrise and sunset are displayed separately when supplied.
- Changing units updates all relevant values without changing source data.
- Saved cities survive restart.
- Offline mode displays clearly labelled cached data or a useful no-connection state.
- API errors, ambiguous locations, missing fields, polar day/night and provider limits are handled without fabricated values.
- Provider attribution and terms are reviewed before release.

## Initial scope exclusions

- No severe-weather alert guarantee in the first version.
- No radar animation unless a provider and licensing path are selected.
- No automatic GPS location without explicit opt-in.
- No AI-generated weather forecasts.
