using MediaBrowser.Common.Configuration;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;
namespace Jellyfin.Plugin.SakuraTeaTest;
public sealed class Plugin(IApplicationPaths paths, IXmlSerializer xml) : BasePlugin<BasePluginConfiguration>(paths, xml)
{
    public override Guid Id => Guid.Parse("3ae3992a-a901-4154-8aa3-a851998fd04c");
    public override string Name => "Sakura Tea Test";
    public override string Description => "Experimental season and episode browser for Jellyfin Web.";
}
