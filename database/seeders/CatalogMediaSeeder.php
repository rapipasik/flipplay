<?php

namespace Database\Seeders;

use App\Models\Media;
use Illuminate\Database\Seeder;

class CatalogMediaSeeder extends Seeder
{
    private const MEDIA = [
        [
            'title' => 'Attack on Titan', 'type' => 'Anime', 'genre' => 'Action, Drama', 'episodes' => 89, 'duration_minutes' => null,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Anime_Expo_2013_-_Attack_on_Titan_Cosplay_%289228414744%29.jpg/960px-Anime_Expo_2013_-_Attack_on_Titan_Cosplay_%289228414744%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Anime_Expo_2013_-_Attack_on_Titan_Cosplay_(9228414744).jpg',
            'thumbnail_credit' => 'William Tung from USA', 'thumbnail_license' => 'CC BY-SA 2.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/2.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Spy x Family', 'type' => 'Anime', 'genre' => 'Action, Comedy', 'episodes' => 37, 'duration_minutes' => null,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Anya%2C_Loid_and_Yor_Forger_cosplay_from_Anime_Boston_2025-20250523_1056AM.jpg/960px-Anya%2C_Loid_and_Yor_Forger_cosplay_from_Anime_Boston_2025-20250523_1056AM.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Anya,_Loid_and_Yor_Forger_cosplay_from_Anime_Boston_2025-20250523_1056AM.jpg',
            'thumbnail_credit' => 'Abzeronow', 'thumbnail_license' => 'CC BY 4.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by/4.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Your Lie in April', 'type' => 'Anime', 'genre' => 'Drama, Romance', 'episodes' => 22, 'duration_minutes' => null,
            'thumbnail' => 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Shigatsu_wa_Kimi_no_Uso_logo.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Shigatsu_wa_Kimi_no_Uso_logo.png',
            'thumbnail_credit' => 'A-1 Pictures / Kodansha', 'thumbnail_license' => 'Public domain',
            'thumbnail_license_url' => null, 'thumbnail_fit' => 'contain',
        ],
        [
            'title' => 'Death Note', 'type' => 'Anime', 'genre' => 'Thriller, Supernatural', 'episodes' => 37, 'duration_minutes' => null,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Death_Note_Cosplay_Japantag_Duesseldorf_2025.jpg/960px-Death_Note_Cosplay_Japantag_Duesseldorf_2025.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Death_Note_Cosplay_Japantag_Duesseldorf_2025.jpg',
            'thumbnail_credit' => 'Markbenecke', 'thumbnail_license' => 'CC BY-SA 4.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/4.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Fullmetal Alchemist: Brotherhood', 'type' => 'Anime', 'genre' => 'Action, Fantasy', 'episodes' => 64, 'duration_minutes' => null,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/C2E2_2015_-_Fullmetal_Alchemist_%2817306712265%29.jpg/960px-C2E2_2015_-_Fullmetal_Alchemist_%2817306712265%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:C2E2_2015_-_Fullmetal_Alchemist_(17306712265).jpg',
            'thumbnail_credit' => 'GabboT', 'thumbnail_license' => 'CC BY-SA 2.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/2.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Cowboy Bebop', 'type' => 'Anime', 'genre' => 'Sci-Fi, Action', 'episodes' => 26, 'duration_minutes' => null,
            'thumbnail' => 'https://upload.wikimedia.org/wikipedia/commons/3/37/Cosplayer_of_Ed%2C_Cowboy_Bebop_at_Anime_Expo_2003-07.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Cosplayer_of_Ed,_Cowboy_Bebop_at_Anime_Expo_2003-07.jpg',
            'thumbnail_credit' => 'Clyde Adams III', 'thumbnail_license' => 'CC BY 2.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by/2.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Hunter x Hunter', 'type' => 'Anime', 'genre' => 'Adventure, Fantasy', 'episodes' => 148, 'duration_minutes' => null,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Hunter_x_Hunter_%2821020924976%29.jpg/960px-Hunter_x_Hunter_%2821020924976%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Hunter_x_Hunter_(21020924976).jpg',
            'thumbnail_credit' => 'Oliver Ayala', 'thumbnail_license' => 'CC BY 2.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by/2.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Violet Evergarden', 'type' => 'Anime', 'genre' => 'Drama, Fantasy', 'episodes' => 13, 'duration_minutes' => null,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Violet_Evergarden_cosplay_at_SMASH_2025.jpg/960px-Violet_Evergarden_cosplay_at_SMASH_2025.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Violet_Evergarden_cosplay_at_SMASH_2025.jpg',
            'thumbnail_credit' => 'Benlisquare', 'thumbnail_license' => 'CC BY-SA 4.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/4.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Naruto', 'type' => 'Anime', 'genre' => 'Action, Adventure', 'episodes' => 220, 'duration_minutes' => null,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/Cosplay_of_Naruto_Uzumaki_at_Florida_Supercon_2013_%289361352904%29.jpg/960px-Cosplay_of_Naruto_Uzumaki_at_Florida_Supercon_2013_%289361352904%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Cosplay_of_Naruto_Uzumaki_at_Florida_Supercon_2013_(9361352904).jpg',
            'thumbnail_credit' => 'Super Festivals from Ft. Lauderdale, USA', 'thumbnail_license' => 'CC BY 2.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by/2.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Haikyu!!', 'type' => 'Anime', 'genre' => 'Sports, Comedy', 'episodes' => 85, 'duration_minutes' => null,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Anime_Boston_2023_Tobio_Kageyama_cosplay_04-08-2023_249PM.jpg/960px-Anime_Boston_2023_Tobio_Kageyama_cosplay_04-08-2023_249PM.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Anime_Boston_2023_Tobio_Kageyama_cosplay_04-08-2023_249PM.jpg',
            'thumbnail_credit' => 'Abzeronow', 'thumbnail_license' => 'CC BY-SA 4.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/4.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'A Silent Voice', 'type' => 'Film', 'genre' => 'Drama, Romance', 'episodes' => null, 'duration_minutes' => 130,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/A_silent_voice_pilgrimage.jpg/960px-A_silent_voice_pilgrimage.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:A_silent_voice_pilgrimage.jpg',
            'thumbnail_credit' => 'UnEtudiantSurTerre', 'thumbnail_license' => 'CC BY-SA 4.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/4.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'The Godfather', 'type' => 'Film', 'genre' => 'Crime, Drama', 'episodes' => null, 'duration_minutes' => 175,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/The_Godfather_logo.svg/960px-The_Godfather_logo.svg.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:The_Godfather_logo.svg',
            'thumbnail_credit' => 'Paramount Pictures (1972)', 'thumbnail_license' => 'Public domain',
            'thumbnail_license_url' => null, 'thumbnail_fit' => 'contain',
        ],
        [
            'title' => 'The Shawshank Redemption', 'type' => 'Film', 'genre' => 'Drama', 'episodes' => null, 'duration_minutes' => 142,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/Mansfield_OH_-_Reformatory_-_Closed.jpg/960px-Mansfield_OH_-_Reformatory_-_Closed.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Mansfield_OH_-_Reformatory_-_Closed.jpg',
            'thumbnail_credit' => 'Mike Sharp (Wikivoyage)', 'thumbnail_license' => 'CC BY-SA 4.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/4.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Inception', 'type' => 'Film', 'genre' => 'Sci-Fi, Action', 'episodes' => null, 'duration_minutes' => 148,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2e/Inception-wordmark.svg/960px-Inception-wordmark.svg.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Inception-wordmark.svg',
            'thumbnail_credit' => 'Know-World', 'thumbnail_license' => 'Public domain',
            'thumbnail_license_url' => null, 'thumbnail_fit' => 'contain',
        ],
        [
            'title' => 'Interstellar', 'type' => 'Film', 'genre' => 'Sci-Fi, Drama', 'episodes' => null, 'duration_minutes' => 169,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Interstellar_movie_black_hole_with_Doppler_shift_and_gravitational_redshift.jpg/960px-Interstellar_movie_black_hole_with_Doppler_shift_and_gravitational_redshift.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Interstellar_movie_black_hole_with_Doppler_shift_and_gravitational_redshift.jpg',
            'thumbnail_credit' => 'Oliver James, Eugénie von Tunzelmann, Paul Franklin and Kip S Thorne', 'thumbnail_license' => 'CC BY 3.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by/3.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Spirited Away', 'type' => 'Film', 'genre' => 'Animation, Fantasy', 'episodes' => null, 'duration_minutes' => 125,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Cosplay_of_No-Face_from_Spirited_Away_at_Brussels_Comic_Con_2019_%2846385289455%29.jpg/960px-Cosplay_of_No-Face_from_Spirited_Away_at_Brussels_Comic_Con_2019_%2846385289455%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Cosplay_of_No-Face_from_Spirited_Away_at_Brussels_Comic_Con_2019_(46385289455).jpg',
            'thumbnail_credit' => 'Miguel Discart', 'thumbnail_license' => 'CC BY-SA 2.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/2.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Parasite', 'type' => 'Film', 'genre' => 'Thriller, Drama', 'episodes' => null, 'duration_minutes' => 132,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Parasite_filming_location.jpg/960px-Parasite_filming_location.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Parasite_filming_location.jpg',
            'thumbnail_credit' => 'Aatu Dorochenko', 'thumbnail_license' => 'CC BY-SA 4.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/4.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'The Dark Knight', 'type' => 'Film', 'genre' => 'Action, Crime', 'episodes' => null, 'duration_minutes' => 152,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/The_Dark_Knight_Batman.jpg/960px-The_Dark_Knight_Batman.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:The_Dark_Knight_Batman.jpg',
            'thumbnail_credit' => 'Jason Cipriani', 'thumbnail_license' => 'CC BY 2.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by/2.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Your Name', 'type' => 'Film', 'genre' => 'Animation, Romance', 'episodes' => null, 'duration_minutes' => 106,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Hida-Furukawa_platform_in_snow.jpg/960px-Hida-Furukawa_platform_in_snow.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Hida-Furukawa_platform_in_snow.jpg',
            'thumbnail_credit' => 'Miyuki Meinaka', 'thumbnail_license' => 'CC BY-SA 4.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/4.0', 'thumbnail_fit' => 'cover',
        ],
        [
            'title' => 'Coco', 'type' => 'Film', 'genre' => 'Animation, Adventure', 'episodes' => null, 'duration_minutes' => 105,
            'thumbnail' => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Lucca_Comics_%26_Games_2019_-_Cosplay_Coco.jpg/960px-Lucca_Comics_%26_Games_2019_-_Cosplay_Coco.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
            'thumbnail_source_url' => 'https://commons.wikimedia.org/wiki/File:Lucca_Comics_%26_Games_2019_-_Cosplay_Coco.jpg',
            'thumbnail_credit' => 'Syrio', 'thumbnail_license' => 'CC BY-SA 4.0',
            'thumbnail_license_url' => 'https://creativecommons.org/licenses/by-sa/4.0', 'thumbnail_fit' => 'cover',
        ],
    ];

    public function run(): void
    {
        foreach (self::MEDIA as $item) {
            $attributes = $item;
            $attributes['thumbnail_remote_url'] = $item['thumbnail'];
            $attributes['thumbnail'] = null;

            Media::updateOrCreate(['title' => $item['title']], $attributes);
        }
    }
}
