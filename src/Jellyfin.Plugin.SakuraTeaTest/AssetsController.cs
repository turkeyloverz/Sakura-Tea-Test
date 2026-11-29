using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace Jellyfin.Plugin.SakuraTeaTest;
[ApiController, AllowAnonymous, Route("SakuraTeaTest")]
public sealed class AssetsController : ControllerBase
{
    [HttpGet("{file}")]
    public IActionResult Asset(string file)
    {
        if (file is not ("episodes.js" or "episodes.css")) return NotFound();
        var stream = typeof(Plugin).Assembly.GetManifestResourceStream("Jellyfin.Plugin.SakuraTeaTest.Assets." + file);
        return stream is null ? NotFound() : File(stream, file.EndsWith(".js") ? "text/javascript" : "text/css");
    }
}
