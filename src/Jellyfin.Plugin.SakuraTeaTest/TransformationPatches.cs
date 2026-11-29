using Jellyfin.Plugin.SakuraTeaTest.Model;
namespace Jellyfin.Plugin.SakuraTeaTest.Helpers;
public static class TransformationPatches
{
    public static string IndexHtml(PatchRequestPayload payload)
    {
        var html = payload.Contents ?? string.Empty;
        if (html.Contains("data-sakura-tea-test")) return html;
        return html.Replace("</head>", "<link data-sakura-tea-test rel='stylesheet' href='../SakuraTeaTest/episodes.css'></head>")
                   .Replace("</body>", "<script defer data-sakura-tea-test src='../SakuraTeaTest/episodes.js'></script></body>");
    }
}
