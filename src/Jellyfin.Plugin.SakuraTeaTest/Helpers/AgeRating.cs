using MediaBrowser.Controller.Entities;
using MediaBrowser.Controller.Entities.TV;
using MediaBrowser.Model.Globalization;

namespace Jellyfin.Plugin.SakuraTeaTest.Helpers;

internal static class AgeRating
{
    public static bool IsAdult(BaseItem item, ILocalizationManager localization)
    {
        if (item is CollectionFolder) return false;
        var source = item;
        string? rating = EffectiveRating(source);
        if (rating is null && item is Episode or Season)
        {
            foreach (var parent in item.GetParents().Where(parent => parent is Season or Series))
            {
                rating = EffectiveRating(parent);
                if (rating is not null) { source = parent; break; }
            }
        }
        if (rating is null) return false;
        var label = rating.ToUpperInvariant().Replace(" ", "");
        if (label is "18" or "18+" or "R18" or "R18+" or "NC-17" or "X" or "XXX") return true;
        var score = localization.GetRatingScore(rating, source.GetPreferredMetadataCountryCode());
        var adult = localization.GetRatingScore("18", "GB");
        return score is not null && adult is not null && score.Score >= adult.Score;
    }

    private static string? EffectiveRating(BaseItem item) =>
        !string.IsNullOrWhiteSpace(item.CustomRating) ? item.CustomRating.Trim() :
        !string.IsNullOrWhiteSpace(item.OfficialRating) ? item.OfficialRating.Trim() : null;
}
