# Sakura Tea Test

Version 0.2.1.0 is a standalone test edition of the Sakura Tea theme for Jellyfin 12. Disable stable Sakura Tea while testing this full edition, since both customize the same Home page. Each edition has its own plugin identity and settings. Keep File Transformation enabled.

Add this repository under Dashboard → Plugins → Repositories:

    https://raw.githubusercontent.com/turkeyloverz/Sakura-Tea-Test/main/manifest.json

Update Sakura Tea Test, restart Jellyfin, and reload Jellyfin Web. Configure the test edition from its own dashboard page. The original Anime hero is the default. The theme toggle also controls library and search pages, side drawers, dialogs and form fields. Additional hero sources and ordering are available in Overview. Open a series and scroll past its primary details to find Browse episodes. The catalogue retains the earlier episode-only package for rollback.

Build with the .NET 10 SDK using the project under src. The layout smoke test in tests/layout.cjs uses Playwright Core and a Chromium browser.

