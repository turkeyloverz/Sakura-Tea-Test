using System.Text.Json.Serialization;

namespace Jellyfin.Plugin.SakuraTeaTest.Model;

public sealed class PatchRequestPayload
{
    [JsonPropertyName("contents")]
    public string? Contents { get; set; }
}

