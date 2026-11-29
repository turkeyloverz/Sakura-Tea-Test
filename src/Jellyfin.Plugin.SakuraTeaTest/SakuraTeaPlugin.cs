using Jellyfin.Plugin.SakuraTeaTest.Configuration;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;

namespace Jellyfin.Plugin.SakuraTeaTest;

public sealed class SakuraTeaPlugin : BasePlugin<PluginConfiguration>, IHasWebPages
{
    public SakuraTeaPlugin(IApplicationPaths applicationPaths, IXmlSerializer xmlSerializer)
        : base(applicationPaths, xmlSerializer)
    {
        Instance = this;
    }

    public static SakuraTeaPlugin Instance { get; private set; } = null!;

    public override Guid Id => Guid.Parse("3ae3992a-a901-4154-8aa3-a851998fd04c");
    public override string Name => "Sakura Tea Test";
    public override string Description => "A Sakura-inspired cinematic Jellyfin Web experience.";

    public IEnumerable<PluginPageInfo> GetPages()
    {
        yield return new PluginPageInfo
        {
            Name = Name,
            DisplayName = Name,
            EnableInMainMenu = true,
            MenuIcon = "local_florist",
            EmbeddedResourcePath = $"{GetType().Namespace}.Configuration.config.html"
        };
    }
}
