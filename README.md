# Sakura Tea Test

An independent Jellyfin 12 test plugin for browsing episodes. It works with the stable Sakura Tea theme or on its own. Install File Transformation for Jellyfin Web injection.

In Dashboard → Plugins → Repositories, add the repository URL:

    https://raw.githubusercontent.com/turkeyloverz/Sakura-Tea-Test/main/manifest.json

Install Sakura Tea Test from the catalogue and restart Jellyfin. Open a series, season or episode to choose a season, search episode names or numbers, reverse the order, or switch layouts. Select an episode to open its native details. To remove the experiment, uninstall Sakura Tea Test and restart.

Build with the .NET 10 SDK:

    dotnet build src/Jellyfin.Plugin.SakuraTeaTest/Jellyfin.Plugin.SakuraTeaTest.csproj -c Release

The packaged preview is in builds/. Its plugin ID, assembly and API routes are specific to Sakura Tea Test.
