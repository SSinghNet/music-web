export interface paths {
    "/v1/admin/artists/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["AdminService_UpdateArtist"];
        trace?: never;
    };
    "/v1/admin/artists/{id}/edits": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_ListArtistEdits"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/artists/{id}/edits/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_ResetArtistFields"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/artists/{id}/image": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["AdminService_SetArtistImage"];
        post?: never;
        delete: operations["AdminService_DeleteArtistImage"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/ingest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_GetIngestStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/metadata/release-groups/{id}/editions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_ListReleaseGroupEditions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/metadata/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_SearchMetadata"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/pending": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_ListPendingItems"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/pending/dismiss": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_DismissPendingItems"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/pending/filters": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_GetPendingFilters"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/pending/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_RetryPendingItems"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/pending/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_GetPendingItem"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/pending/{id}/candidates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_ListPendingItemCandidates"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/pending/{id}/dismiss": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_DismissPendingItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/pending/{id}/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_ResolvePendingItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/pending/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_RestorePendingItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/pending/{id}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_RetryPendingItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/queue-failures": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_ListQueueFailures"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/queue-failures/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_RetryQueueFailures"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/record-labels/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["AdminService_UpdateRecordLabel"];
        trace?: never;
    };
    "/v1/admin/record-labels/{id}/merge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_MergeRecordLabel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/releases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_AddRelease"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/releases/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["AdminService_DeleteRelease"];
        options?: never;
        head?: never;
        patch: operations["AdminService_UpdateRelease"];
        trace?: never;
    };
    "/v1/admin/releases/{id}/rematch": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_RematchRelease"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/releases/{release_id}/covers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_ListCovers"];
        put?: never;
        post: operations["AdminService_AddCover"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/releases/{release_id}/covers/{cover_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["AdminService_DeleteCover"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/releases/{release_id}/covers/{cover_id}/shown": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["AdminService_ShowCover"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/releases/{release_id}/metadata-diff": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_GetMetadataDiff"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/releases/{release_id}/metadata-diff/apply": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_ApplyMetadataDiff"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/releases/{release_id}/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_AddReleaseTag"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/releases/{release_id}/tags/{tag_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["AdminService_RemoveReleaseTag"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_ListReviews"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/reviews/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["AdminService_DeleteUserReview"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/scrape-jobs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_ListScrapeJobs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/tags/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["AdminService_DeleteTag"];
        options?: never;
        head?: never;
        patch: operations["AdminService_UpdateTag"];
        trace?: never;
    };
    "/v1/admin/tags/{id}/merge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AdminService_MergeTag"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_ListUsers"];
        put?: never;
        post: operations["AdminService_CreateUser"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/users/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AdminService_GetUserAccount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["AdminService_UpdateUser"];
        trace?: never;
    };
    "/v1/admin/users/{id}/login-block": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["AdminService_LiftLoginBlock"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/admin/users/{id}/picture": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["AdminService_DeleteUserPicture"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/artists": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_ListArtists"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/artists/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_GetArtist"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/artists/{id}/releases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_ListArtistReleases"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AccountService_Login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AccountService_Logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AccountService_RefreshToken"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/chart-years": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListChartYears"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/charts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListCharts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/lists": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["LibraryService_CreateList"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/lists/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_GetList"];
        put?: never;
        post?: never;
        delete: operations["LibraryService_DeleteList"];
        options?: never;
        head?: never;
        patch: operations["LibraryService_UpdateList"];
        trace?: never;
    };
    "/v1/lists/{list_id}/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListListItems"];
        put?: never;
        post: operations["LibraryService_AddListItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/lists/{list_id}/items/{item_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["LibraryService_RemoveListItem"];
        options?: never;
        head?: never;
        patch: operations["LibraryService_MoveListItem"];
        trace?: never;
    };
    "/v1/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AccountService_GetMe"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["AccountService_UpdateMe"];
        trace?: never;
    };
    "/v1/me/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["SocialService_ExportMyData"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/feed": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["SocialService_ListFeed"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/following/{user_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["SocialService_GetFollowState"];
        put: operations["SocialService_FollowUser"];
        post?: never;
        delete: operations["SocialService_UnfollowUser"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/listened": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListListened"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/lists": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListMyLists"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AccountService_ChangePassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/picture": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["AccountService_SetPicture"];
        post?: never;
        delete: operations["AccountService_DeletePicture"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/release-states": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListMyReleaseStates"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["AccountService_ListSessions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/sessions/end-others": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AccountService_EndOtherSessions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/sessions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["AccountService_EndSession"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/spotify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["SpotifyService_GetSpotifyLink"];
        put?: never;
        post?: never;
        delete: operations["SpotifyService_DeleteSpotifyLink"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/spotify/link": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["SpotifyService_StartSpotifyLink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/spotify/link/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["SpotifyService_CompleteSpotifyLink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/spotify/plays": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["SpotifyService_ListSpotifyPlays"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/spotify/releases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["SpotifyService_AddSpotifyRelease"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/me/to-listen": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListToListen"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/new-music": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_ListNewMusic"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/new-music/filters": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_GetNewMusicFilters"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/record-labels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_ListRecordLabels"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/record-labels/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_GetRecordLabel"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/record-labels/{id}/releases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_ListRecordLabelReleases"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/releases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_ListReleases"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/releases/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_GetRelease"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/releases/{release_id}/listened": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["LibraryService_MarkListened"];
        post?: never;
        delete: operations["LibraryService_UnmarkListened"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/releases/{release_id}/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["LibraryService_PutReview"];
        post?: never;
        delete: operations["LibraryService_DeleteReview"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/releases/{release_id}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListReleaseReviews"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/releases/{release_id}/to-listen": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["LibraryService_SaveToListen"];
        post?: never;
        delete: operations["LibraryService_RemoveToListen"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListRecentReviews"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/reviews/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_GetReview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_Search"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_ListTags"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/tags/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_GetTag"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/tags/{id}/releases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["CatalogService_ListTagReleases"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/uploads": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["AccountService_CreateUpload"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/usernames/{username}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_GetUserByUsername"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_GetUser"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{user_id}/chart-years": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListUserChartYears"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{user_id}/charts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListUserCharts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{user_id}/followers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["SocialService_ListFollowers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{user_id}/following": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["SocialService_ListFollowing"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{user_id}/lists": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListUserLists"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{user_id}/reviews": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["LibraryService_ListUserReviews"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/v1/users/{user_id}/statistics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["SocialService_GetUserStatistics"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Activity: {
            id: string;
            /** Format: date-time */
            happened_at?: string;
            review?: components["schemas"]["Review"];
            list?: components["schemas"]["List"];
        };
        AddCoverBody: {
            upload_id?: string;
            url?: string;
            shown?: boolean;
        };
        AddCoverResponse: {
            cover?: components["schemas"]["Cover"];
        };
        AddListItemBody: {
            release_id?: string;
            /** Format: int32 */
            position?: number;
        };
        AddListItemResponse: {
            item?: components["schemas"]["ListItem"];
        };
        AddReleaseRequest: {
            musicbrainz?: components["schemas"]["MusicBrainzReference"];
        };
        AddReleaseResponse: {
            release?: components["schemas"]["Release"];
        };
        AddReleaseTagBody: {
            name?: string;
        };
        AddReleaseTagResponse: {
            tag?: components["schemas"]["ReleaseTag"];
        };
        AddSpotifyReleaseRequest: {
            title?: string;
            artists?: string[];
            type?: components["schemas"]["ReleaseType"];
            release_date?: components["schemas"]["Date"];
        };
        AddSpotifyReleaseResponse: {
            release?: components["schemas"]["Release"];
        };
        Any: {
            "@type": string;
        } & {
            [key: string]: unknown;
        };
        ApplyMetadataDiffBody: {
            fields?: string[];
        };
        ApplyMetadataDiffResponse: {
            release?: components["schemas"]["Release"];
        };
        Artist: {
            id: string;
            name: string;
            sort_name: string;
            disambiguation: string;
            country: string;
            begin_date?: components["schemas"]["Date"];
            end_date?: components["schemas"]["Date"];
            ended: boolean;
            image_url: string;
            bio?: components["schemas"]["SourcedText"];
            links: components["schemas"]["Link"][];
            musicbrainz_id: string;
            image_credit?: components["schemas"]["ImageCredit"];
            type: components["schemas"]["ArtistType"];
        };
        ArtistCredit: {
            artist_id: string;
            name: string;
            join_phrase: string;
        };
        ArtistCreditsEdit: {
            values: components["schemas"]["ArtistCredit"][];
        };
        /**
         * @default ARTIST_FIELD_UNSPECIFIED
         * @enum {string}
         */
        ArtistField: "ARTIST_FIELD_UNSPECIFIED" | "ARTIST_FIELD_NAME" | "ARTIST_FIELD_SORT_NAME" | "ARTIST_FIELD_BIO" | "ARTIST_FIELD_IMAGE";
        ArtistStatistics: {
            artist?: components["schemas"]["ArtistSummary"];
            /** Format: int32 */
            review_count: number;
            /** Format: double */
            average_score: number;
        };
        ArtistSummary: {
            id: string;
            name: string;
            disambiguation: string;
            image_url: string;
            image_credit?: components["schemas"]["ImageCredit"];
        };
        /**
         * @default ARTIST_TYPE_UNSPECIFIED
         * @enum {string}
         */
        ArtistType: "ARTIST_TYPE_UNSPECIFIED" | "ARTIST_TYPE_PERSON" | "ARTIST_TYPE_GROUP" | "ARTIST_TYPE_ORCHESTRA" | "ARTIST_TYPE_CHOIR" | "ARTIST_TYPE_CHARACTER" | "ARTIST_TYPE_OTHER";
        AverageChartEntry: {
            /** Format: int32 */
            rank: number;
            release?: components["schemas"]["ReleaseSummary"];
            /** Format: double */
            average_score: number;
            /** Format: int32 */
            review_count: number;
        };
        BackgroundQueue: {
            kind: components["schemas"]["BackgroundQueueKind"];
            /** Format: int32 */
            done: number;
            /** Format: int32 */
            waiting: number;
            /** Format: int32 */
            retrying: number;
            /** Format: date-time */
            next_retry_at?: string;
            /** Format: int32 */
            failed: number;
        };
        /**
         * @default BACKGROUND_QUEUE_KIND_UNSPECIFIED
         * @enum {string}
         */
        BackgroundQueueKind: "BACKGROUND_QUEUE_KIND_UNSPECIFIED" | "BACKGROUND_QUEUE_KIND_ARTIST_DETAILS" | "BACKGROUND_QUEUE_KIND_RELEASE_LABELS" | "BACKGROUND_QUEUE_KIND_LABEL_DETAILS" | "BACKGROUND_QUEUE_KIND_COVERS" | "BACKGROUND_QUEUE_KIND_SMALL_COVERS" | "BACKGROUND_QUEUE_KIND_ARTIST_PHOTOS" | "BACKGROUND_QUEUE_KIND_RELEASE_DETAILS";
        ChangePasswordRequest: {
            current_password?: string;
            new_password?: string;
        };
        ChangePasswordResponse: Record<string, never>;
        ChartEntry: {
            /** Format: int32 */
            rank: number;
            release?: components["schemas"]["ReleaseSummary"];
            /** Format: int32 */
            score: number;
        };
        /**
         * @default CHART_KIND_UNSPECIFIED
         * @enum {string}
         */
        ChartKind: "CHART_KIND_UNSPECIFIED" | "CHART_KIND_ALBUM" | "CHART_KIND_TRACK";
        CompleteSpotifyLinkRequest: {
            code?: string;
            state?: string;
        };
        CompleteSpotifyLinkResponse: Record<string, never>;
        Cover: {
            id: string;
            url: string;
            source: components["schemas"]["CoverSource"];
            shown: boolean;
            /** Format: date-time */
            created_at?: string;
        };
        /**
         * @default COVER_SOURCE_UNSPECIFIED
         * @enum {string}
         */
        CoverSource: "COVER_SOURCE_UNSPECIFIED" | "COVER_SOURCE_COVER_ART_ARCHIVE" | "COVER_SOURCE_ADMIN";
        CreateListRequest: {
            name?: string;
            description?: string;
        };
        CreateListResponse: {
            list?: components["schemas"]["List"];
        };
        CreateUploadRequest: {
            content_type?: string;
            /** Format: int32 */
            size_bytes?: number;
        };
        CreateUploadResponse: {
            upload_id: string;
            upload_url: string;
            headers: {
                [key: string]: string;
            };
            /** Format: date-time */
            expires_at?: string;
        };
        CreateUserRequest: {
            username?: string;
            password?: string;
            display_name?: string;
        };
        CreateUserResponse: {
            user?: components["schemas"]["User"];
        };
        /**
         * Represents a whole or partial calendar date, such as a birthday. The time of
         *     day and time zone are either specified elsewhere or are insignificant. The
         *     date is relative to the Gregorian Calendar. This can represent one of the
         *     following:
         * @description * A full date, with non-zero year, month, and day values.
         *     * A month and day, with a zero year (for example, an anniversary).
         *     * A year on its own, with a zero month and a zero day.
         *     * A year and month, with a zero day (for example, a credit card expiration
         *       date).
         *
         *     Related types:
         *
         *     * [google.type.TimeOfDay][google.type.TimeOfDay]
         *     * [google.type.DateTime][google.type.DateTime]
         *     * [google.protobuf.Timestamp][google.protobuf.Timestamp]
         */
        Date: {
            /**
             * Format: int32
             * @description Year of the date. Must be from 1 to 9999, or 0 to specify a date without
             *     a year.
             */
            year: number;
            /**
             * Format: int32
             * @description Month of a year. Must be from 1 to 12, or 0 to specify a year without a
             *     month and day.
             */
            month: number;
            /**
             * Format: int32
             * @description Day of a month. Must be from 1 to 31 and valid for the year and month, or 0
             *     to specify a year by itself or a year and month where the day isn't
             *     significant.
             */
            day: number;
        };
        DeleteArtistImageResponse: Record<string, never>;
        DeleteCoverResponse: Record<string, never>;
        DeleteListResponse: Record<string, never>;
        DeletePictureResponse: Record<string, never>;
        DeleteReleaseResponse: Record<string, never>;
        DeleteReviewResponse: Record<string, never>;
        DeleteSpotifyLinkResponse: Record<string, never>;
        DeleteTagResponse: Record<string, never>;
        DeleteUserPictureResponse: Record<string, never>;
        DeleteUserReviewResponse: Record<string, never>;
        DismissPendingItemBody: Record<string, never>;
        DismissPendingItemResponse: Record<string, never>;
        DismissPendingItemsRequest: {
            ids?: string[];
        };
        DismissPendingItemsResponse: {
            /** Format: int32 */
            dismissed_count: number;
        };
        EndOtherSessionsRequest: Record<string, never>;
        EndOtherSessionsResponse: {
            /** Format: int32 */
            ended_count: number;
        };
        EndSessionResponse: Record<string, never>;
        /**
         * @default EXPORT_KIND_UNSPECIFIED
         * @enum {string}
         */
        ExportKind: "EXPORT_KIND_UNSPECIFIED" | "EXPORT_KIND_REVIEWS" | "EXPORT_KIND_LISTENED" | "EXPORT_KIND_LISTS";
        ExportMyDataResponse: {
            file_name: string;
            content_type: string;
            content: string;
        };
        FieldDifference: {
            field: string;
            stored?: unknown;
            current?: unknown;
        };
        FollowUserResponse: Record<string, never>;
        GetArtistResponse: {
            artist?: components["schemas"]["Artist"];
        };
        GetFollowStateResponse: {
            following: boolean;
            followed_by: boolean;
        };
        GetIngestStatusResponse: {
            lag: components["schemas"]["TopicLag"][];
            sources: components["schemas"]["SourceCount"][];
            /** Format: int32 */
            retrying_count: number;
            /** Format: int32 */
            escalated_count: number;
            lag_unavailable: boolean;
            queues: components["schemas"]["BackgroundQueue"][];
        };
        GetListResponse: {
            list?: components["schemas"]["List"];
        };
        GetMeResponse: {
            profile?: components["schemas"]["Profile"];
            admin: boolean;
            /** Format: int32 */
            listened_count: number;
        };
        GetMetadataDiffResponse: {
            differences: components["schemas"]["FieldDifference"][];
        };
        GetNewMusicFiltersResponse: {
            sources: string[];
            special_labels: string[];
        };
        GetPendingFiltersResponse: {
            sources: string[];
        };
        GetPendingItemResponse: {
            item?: components["schemas"]["PendingItem"];
            attempts: components["schemas"]["RetryAttempt"][];
            candidates: components["schemas"]["MetadataCandidate"][];
            candidates_unavailable: boolean;
        };
        GetRecordLabelResponse: {
            record_label?: components["schemas"]["RecordLabel"];
            details?: components["schemas"]["RecordLabelDetails"];
        };
        GetReleaseResponse: {
            release?: components["schemas"]["Release"];
        };
        GetReviewResponse: {
            review?: components["schemas"]["Review"];
        };
        GetSpotifyLinkResponse: {
            available: boolean;
            linked: boolean;
            /** Format: date-time */
            linked_at?: string;
        };
        GetTagResponse: {
            tag?: components["schemas"]["v1.Tag"];
        };
        GetUserAccountResponse: {
            user?: components["schemas"]["User"];
        };
        GetUserByUsernameResponse: {
            profile?: components["schemas"]["Profile"];
        };
        GetUserResponse: {
            profile?: components["schemas"]["Profile"];
        };
        GetUserStatisticsResponse: {
            /** Format: int32 */
            review_count: number;
            /** Format: double */
            average_score?: number;
            /** Format: int32 */
            artist_count: number;
            scores: components["schemas"]["ScoreCount"][];
            review_months: components["schemas"]["PeriodCount"][];
            release_decades: components["schemas"]["PeriodCount"][];
            tags: components["schemas"]["TagStatistics"][];
            artists: components["schemas"]["ArtistStatistics"][];
            highest_reviews: components["schemas"]["Review"][];
            lowest_reviews: components["schemas"]["Review"][];
            years: number[];
            record_labels: components["schemas"]["RecordLabelStatistics"][];
        };
        ImageCredit: {
            author: string;
            license: string;
            license_url: string;
            source_url: string;
        };
        LiftLoginBlockResponse: Record<string, never>;
        Link: {
            type: string;
            url: string;
        };
        LinksEdit: {
            values: components["schemas"]["Link"][];
        };
        List: {
            id: string;
            user?: components["schemas"]["UserSummary"];
            name: string;
            description: string;
            /** Format: int32 */
            item_count: number;
            /** Format: date-time */
            created_at?: string;
            /** Format: date-time */
            updated_at?: string;
            cover_urls: string[];
            small_cover_urls: string[];
        };
        ListArtistEditsResponse: {
            fields: components["schemas"]["ArtistField"][];
        };
        ListArtistReleasesResponse: {
            releases: components["schemas"]["ReleaseSummary"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListArtistsResponse: {
            artists: components["schemas"]["ArtistSummary"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListChartYearsResponse: {
            years: number[];
        };
        ListChartsResponse: {
            entries: components["schemas"]["AverageChartEntry"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListCoversResponse: {
            covers: components["schemas"]["Cover"][];
        };
        ListFeedResponse: {
            activities: components["schemas"]["Activity"][];
            next_page_token: string;
        };
        ListFollowersResponse: {
            users: components["schemas"]["UserSummary"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListFollowingResponse: {
            users: components["schemas"]["UserSummary"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListItem: {
            id: string;
            /** Format: int32 */
            position: number;
            release?: components["schemas"]["ReleaseSummary"];
        };
        ListListItemsResponse: {
            items: components["schemas"]["ListItem"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListListenedResponse: {
            releases: components["schemas"]["ListenedRelease"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListMyListsResponse: {
            lists: components["schemas"]["MyList"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListMyReleaseStatesResponse: {
            states: components["schemas"]["ReleaseState"][];
        };
        ListNewMusicResponse: {
            items: components["schemas"]["NewMusicItem"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListPendingItemCandidatesResponse: {
            candidates: components["schemas"]["MetadataCandidate"][];
        };
        ListPendingItemsResponse: {
            items: components["schemas"]["PendingItem"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListQueueFailuresResponse: {
            failures: components["schemas"]["QueueFailure"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListRecentReviewsResponse: {
            reviews: components["schemas"]["Review"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListRecordLabelReleasesResponse: {
            releases: components["schemas"]["ReleaseSummary"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListRecordLabelsResponse: {
            record_labels: components["schemas"]["RecordLabel"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListReleaseGroupEditionsResponse: {
            editions: components["schemas"]["MetadataEdition"][];
        };
        ListReleaseReviewsResponse: {
            reviews: components["schemas"]["Review"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListReleasesResponse: {
            releases: components["schemas"]["ReleaseSummary"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListReviewsResponse: {
            reviews: components["schemas"]["Review"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListScrapeJobsResponse: {
            jobs: components["schemas"]["ScrapeJob"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListSessionsResponse: {
            sessions: components["schemas"]["Session"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListSpotifyPlaysResponse: {
            now_playing?: components["schemas"]["SpotifyNowPlaying"];
            recent: components["schemas"]["SpotifyPlay"][];
        };
        ListTagReleasesResponse: {
            releases: components["schemas"]["ReleaseSummary"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListTagsResponse: {
            tags: components["schemas"]["v1.Tag"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListToListenResponse: {
            releases: components["schemas"]["ToListenRelease"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListUserChartYearsResponse: {
            years: number[];
        };
        ListUserChartsResponse: {
            entries: components["schemas"]["ChartEntry"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListUserListsResponse: {
            lists: components["schemas"]["List"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListUserReviewsResponse: {
            reviews: components["schemas"]["Review"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListUsersResponse: {
            users: components["schemas"]["User"][];
            next_page_token: string;
            /** Format: int32 */
            total_size: number;
        };
        ListenedRelease: {
            release?: components["schemas"]["ReleaseSummary"];
            /** Format: date-time */
            marked_at?: string;
            reviewed: boolean;
            marked: boolean;
        };
        LoginRequest: {
            username?: string;
            password?: string;
            refresh_token_in_cookie?: boolean;
        };
        LoginResponse: {
            tokens?: components["schemas"]["Tokens"];
        };
        LogoutRequest: {
            refresh_token?: string;
        };
        LogoutResponse: Record<string, never>;
        MarkListenedResponse: Record<string, never>;
        MediaEdit: {
            values: components["schemas"]["MediumEdit"][];
        };
        Medium: {
            /** Format: int32 */
            position: number;
            format: string;
            title: string;
            tracks: components["schemas"]["Track"][];
        };
        MediumEdit: {
            /** Format: int32 */
            position: number;
            tracks: components["schemas"]["TrackEdit"][];
        };
        MergeRecordLabelBody: {
            into_record_label_id?: string;
        };
        MergeRecordLabelResponse: {
            record_label?: components["schemas"]["RecordLabel"];
        };
        MergeTagBody: {
            into_tag_id?: string;
        };
        MergeTagResponse: {
            tag?: components["schemas"]["v1.Tag"];
        };
        MetadataArtist: {
            musicbrainz_id: string;
            name: string;
            disambiguation: string;
        };
        MetadataCandidate: {
            musicbrainz?: components["schemas"]["MusicBrainzReference"];
            title: string;
            artist_credits: components["schemas"]["ArtistCredit"][];
            type: components["schemas"]["ReleaseType"];
            release_date?: components["schemas"]["Date"];
            cover_url: string;
            /** Format: double */
            confidence: number;
            edition_note: string;
        };
        MetadataEdition: {
            id: string;
            title: string;
            disambiguation: string;
            date?: components["schemas"]["Date"];
            country: string;
            status: string;
            format: string;
            /** Format: int32 */
            track_count: number;
        };
        /**
         * @default METADATA_SEARCH_TYPE_UNSPECIFIED
         * @enum {string}
         */
        MetadataSearchType: "METADATA_SEARCH_TYPE_UNSPECIFIED" | "METADATA_SEARCH_TYPE_ALBUM" | "METADATA_SEARCH_TYPE_EP" | "METADATA_SEARCH_TYPE_SINGLE" | "METADATA_SEARCH_TYPE_TRACK" | "METADATA_SEARCH_TYPE_ARTIST";
        MoveListItemBody: {
            /** Format: int32 */
            position?: number;
        };
        MoveListItemResponse: {
            item?: components["schemas"]["ListItem"];
        };
        MusicBrainzReference: {
            release_group_id: string;
            edition_id: string;
            recording_id: string;
        };
        MyList: {
            list?: components["schemas"]["List"];
            item_id: string;
        };
        NewMusicItem: {
            id: string;
            release?: components["schemas"]["ReleaseSummary"];
            source: string;
            link: string;
            /** Format: date-time */
            publish_date?: string;
            special_label: string;
        };
        NewMusicMention: {
            id: string;
            source: string;
            link: string;
            /** Format: date-time */
            publish_date?: string;
            special_label: string;
        };
        /**
         * @description Represents a JSON `null`.
         *
         *     `NullValue` is a sentinel, using an enum with only one value to represent
         *     the null value for the `Value` type union.
         *
         *     A field of type `NullValue` with any value other than `0` is considered
         *     invalid. Most ProtoJSON serializers will emit a `Value` with a `null_value`
         *     set as a JSON `null` regardless of the integer value, and so will round trip
         *     to a `0` value.
         *
         *      - NULL_VALUE: Null value.
         * @default NULL_VALUE
         * @enum {string}
         */
        NullValue: "NULL_VALUE";
        OriginalItem: {
            title: string;
            artists: string[];
            type: components["schemas"]["ReleaseType"];
            reference_date?: components["schemas"]["Date"];
            /** Format: int32 */
            score?: number;
            review_markdown: string;
            tags: string[];
        };
        PendingItem: {
            id: string;
            kind: components["schemas"]["PendingKind"];
            status: components["schemas"]["PendingStatus"];
            source: string;
            link: string;
            original?: components["schemas"]["OriginalItem"];
            release_id: string;
            /** Format: int32 */
            retry_count: number;
            /** Format: date-time */
            next_retry_at?: string;
            /** Format: date-time */
            created_at?: string;
            release?: components["schemas"]["ReleaseSummary"];
        };
        /**
         * @default PENDING_KIND_UNSPECIFIED
         * @enum {string}
         */
        PendingKind: "PENDING_KIND_UNSPECIFIED" | "PENDING_KIND_UNMATCHED_RELEASE" | "PENDING_KIND_MISSING_COVER" | "PENDING_KIND_REVIEW_WITHOUT_SCORE";
        /**
         * @default PENDING_STATUS_UNSPECIFIED
         * @enum {string}
         */
        PendingStatus: "PENDING_STATUS_UNSPECIFIED" | "PENDING_STATUS_RETRYING" | "PENDING_STATUS_ESCALATED" | "PENDING_STATUS_RESOLVED" | "PENDING_STATUS_DISMISSED";
        PeriodCount: {
            /** Format: int32 */
            period: number;
            /** Format: int32 */
            review_count: number;
            /** Format: double */
            average_score: number;
        };
        Profile: {
            id: string;
            username: string;
            display_name: string;
            bio: string;
            picture_url: string;
            /** Format: int32 */
            review_count: number;
            /** Format: int32 */
            list_count: number;
            /** Format: int32 */
            follower_count: number;
            /** Format: int32 */
            following_count: number;
        };
        PutReviewBody: {
            /** Format: int32 */
            score?: number;
            text_markdown?: string;
        };
        PutReviewResponse: {
            review?: components["schemas"]["Review"];
        };
        QueueFailure: {
            id: string;
            name: string;
            release_id: string;
            artist_id: string;
            record_label_id: string;
            pending_item_id: string;
            error: string;
            /** Format: date-time */
            failed_at?: string;
        };
        RecordLabel: {
            id: string;
            name: string;
            /** Format: int32 */
            release_count: number;
        };
        RecordLabelDetails: {
            musicbrainz_id: string;
            country: string;
            begin_date?: components["schemas"]["Date"];
            end_date?: components["schemas"]["Date"];
            ended: boolean;
            links: components["schemas"]["Link"][];
            parents: components["schemas"]["ReleaseRecordLabel"][];
            description?: components["schemas"]["SourcedText"];
        };
        /**
         * @default RECORD_LABEL_SORT_UNSPECIFIED
         * @enum {string}
         */
        RecordLabelSort: "RECORD_LABEL_SORT_UNSPECIFIED" | "RECORD_LABEL_SORT_NAME" | "RECORD_LABEL_SORT_MOST_RELEASES";
        RecordLabelStatistics: {
            record_label?: components["schemas"]["RecordLabel"];
            /** Format: int32 */
            review_count: number;
            /** Format: double */
            average_score: number;
        };
        RecordLabelsEdit: {
            values: components["schemas"]["ReleaseRecordLabel"][];
        };
        RefreshTokenRequest: {
            refresh_token?: string;
        };
        RefreshTokenResponse: {
            tokens?: components["schemas"]["Tokens"];
        };
        Release: {
            id: string;
            title: string;
            artist_credits: components["schemas"]["ArtistCredit"][];
            type: components["schemas"]["ReleaseType"];
            secondary_types: string[];
            release_date?: components["schemas"]["Date"];
            first_release_date?: components["schemas"]["Date"];
            disambiguation: string;
            edition_note: string;
            duration?: string;
            cover_url: string;
            tags: components["schemas"]["ReleaseTag"][];
            links: components["schemas"]["Link"][];
            description?: components["schemas"]["SourcedText"];
            stats?: components["schemas"]["ReleaseStats"];
            media: components["schemas"]["Medium"][];
            other_editions: components["schemas"]["ReleaseSummary"][];
            musicbrainz?: components["schemas"]["MusicBrainzReference"];
            new_music: components["schemas"]["NewMusicMention"][];
            small_cover_url: string;
            record_labels: components["schemas"]["ReleaseRecordLabel"][];
        };
        ReleaseRecordLabel: {
            id: string;
            name: string;
        };
        /**
         * @default RELEASE_SORT_UNSPECIFIED
         * @enum {string}
         */
        ReleaseSort: "RELEASE_SORT_UNSPECIFIED" | "RELEASE_SORT_NEWEST" | "RELEASE_SORT_OLDEST" | "RELEASE_SORT_TITLE" | "RELEASE_SORT_HIGHEST_SCORE" | "RELEASE_SORT_RECENTLY_ADDED";
        ReleaseState: {
            release_id: string;
            /** Format: date-time */
            listened_at?: string;
            review?: components["schemas"]["Review"];
            marked: boolean;
            /** Format: date-time */
            to_listen_at?: string;
        };
        ReleaseStats: {
            /** Format: int32 */
            review_count: number;
            /** Format: double */
            average_score?: number;
            /** Format: int64 */
            listen_count: string;
            /** Format: int64 */
            listener_count: string;
            /** Format: double */
            musicbrainz_rating?: number;
            /** Format: int32 */
            musicbrainz_votes: number;
        };
        ReleaseSummary: {
            id: string;
            title: string;
            artist_credits: components["schemas"]["ArtistCredit"][];
            type: components["schemas"]["ReleaseType"];
            release_date?: components["schemas"]["Date"];
            disambiguation: string;
            edition_note: string;
            cover_url: string;
            /** Format: double */
            average_score?: number;
            tags: components["schemas"]["ReleaseTag"][];
            small_cover_url: string;
        };
        ReleaseTag: {
            id: string;
            name: string;
            source: components["schemas"]["TagSource"];
        };
        /**
         * @default RELEASE_TYPE_UNSPECIFIED
         * @enum {string}
         */
        ReleaseType: "RELEASE_TYPE_UNSPECIFIED" | "RELEASE_TYPE_ALBUM" | "RELEASE_TYPE_EP" | "RELEASE_TYPE_SINGLE" | "RELEASE_TYPE_BROADCAST" | "RELEASE_TYPE_OTHER" | "RELEASE_TYPE_TRACK";
        RematchReleaseBody: {
            musicbrainz?: components["schemas"]["MusicBrainzReference"];
        };
        RematchReleaseResponse: {
            release?: components["schemas"]["Release"];
        };
        RemoveListItemResponse: Record<string, never>;
        RemoveReleaseTagResponse: Record<string, never>;
        RemoveToListenResponse: Record<string, never>;
        ResetArtistFieldsBody: {
            fields?: components["schemas"]["ArtistField"][];
        };
        ResetArtistFieldsResponse: {
            artist?: components["schemas"]["Artist"];
        };
        ResolvePendingItemBody: {
            musicbrainz?: components["schemas"]["MusicBrainzReference"];
            /** Format: int32 */
            score?: number;
        };
        ResolvePendingItemResponse: {
            release?: components["schemas"]["Release"];
        };
        RestorePendingItemBody: Record<string, never>;
        RestorePendingItemResponse: {
            item?: components["schemas"]["PendingItem"];
        };
        RetryAttempt: {
            /** Format: date-time */
            attempted_at?: string;
            error: string;
        };
        RetryPendingItemBody: Record<string, never>;
        RetryPendingItemResponse: {
            item?: components["schemas"]["PendingItem"];
        };
        RetryPendingItemsRequest: {
            sources?: string[];
        };
        RetryPendingItemsResponse: {
            /** Format: int32 */
            retried_count: number;
        };
        RetryQueueFailuresRequest: {
            kind?: components["schemas"]["BackgroundQueueKind"];
            ids?: string[];
            all?: boolean;
        };
        RetryQueueFailuresResponse: {
            /** Format: int32 */
            retried_count: number;
        };
        Review: {
            id: string;
            user?: components["schemas"]["UserSummary"];
            release?: components["schemas"]["ReleaseSummary"];
            /** Format: int32 */
            score: number;
            text_markdown: string;
            /** Format: date-time */
            created_at?: string;
            /** Format: date-time */
            updated_at?: string;
            text_cut: boolean;
        };
        SaveToListenResponse: Record<string, never>;
        ScoreCount: {
            /** Format: int32 */
            lowest_score: number;
            /** Format: int32 */
            highest_score: number;
            /** Format: int32 */
            review_count: number;
        };
        ScrapeJob: {
            id: string;
            status: components["schemas"]["ScrapeJobStatus"];
            /** Format: int32 */
            pages: number;
            /** Format: int64 */
            published: string;
            /** Format: int64 */
            errors: string;
            error: string;
            sources: components["schemas"]["ScrapeSource"][];
            /** Format: date-time */
            started_at?: string;
            /** Format: date-time */
            finished_at?: string;
        };
        /**
         * @default SCRAPE_JOB_STATUS_UNSPECIFIED
         * @enum {string}
         */
        ScrapeJobStatus: "SCRAPE_JOB_STATUS_UNSPECIFIED" | "SCRAPE_JOB_STATUS_STARTED" | "SCRAPE_JOB_STATUS_COMPLETED" | "SCRAPE_JOB_STATUS_FAILED";
        ScrapeSource: {
            source: string;
            /** Format: int64 */
            published: string;
            /** Format: int64 */
            failed_fetches: string;
            error: string;
        };
        SearchMetadataResponse: {
            releases: components["schemas"]["MetadataCandidate"][];
            artists: components["schemas"]["MetadataArtist"][];
            next_page_token: string;
        };
        SearchResponse: {
            releases: components["schemas"]["ReleaseSummary"][];
            artists: components["schemas"]["ArtistSummary"][];
            tags: components["schemas"]["v1.Tag"][];
            lists: components["schemas"]["List"][];
            next_page_token: string;
            /** Format: int32 */
            total_releases: number;
            /** Format: int32 */
            total_artists: number;
            /** Format: int32 */
            total_tags: number;
            /** Format: int32 */
            total_lists: number;
            record_labels: components["schemas"]["RecordLabel"][];
            /** Format: int32 */
            total_record_labels: number;
        };
        /**
         * @default SEARCH_TYPE_UNSPECIFIED
         * @enum {string}
         */
        SearchType: "SEARCH_TYPE_UNSPECIFIED" | "SEARCH_TYPE_RELEASE" | "SEARCH_TYPE_ARTIST" | "SEARCH_TYPE_TAG" | "SEARCH_TYPE_LIST" | "SEARCH_TYPE_RECORD_LABEL";
        SecondaryTypesEdit: {
            values: string[];
        };
        Session: {
            id: string;
            /** Format: date-time */
            created_at?: string;
            /** Format: date-time */
            last_used_at?: string;
            current: boolean;
        };
        SetArtistImageBody: {
            upload_id?: string;
            url?: string;
            credit?: components["schemas"]["ImageCredit"];
        };
        SetArtistImageResponse: {
            artist?: components["schemas"]["Artist"];
        };
        SetPictureRequest: {
            upload_id?: string;
        };
        SetPictureResponse: {
            profile?: components["schemas"]["Profile"];
        };
        ShowCoverBody: Record<string, never>;
        ShowCoverResponse: {
            cover?: components["schemas"]["Cover"];
        };
        SourceCount: {
            source: string;
            /** Format: int64 */
            releases: string;
        };
        SourcedText: {
            text: string;
            source_url: string;
            license: string;
        };
        SpotifyAlbum: {
            title: string;
            url: string;
            artists: components["schemas"]["SpotifyName"][];
            release_date?: components["schemas"]["Date"];
            cover_url: string;
        };
        SpotifyName: {
            name: string;
            url: string;
        };
        SpotifyNowPlaying: {
            track?: components["schemas"]["SpotifyTrack"];
            playing: boolean;
            progress?: string;
        };
        SpotifyPlay: {
            track?: components["schemas"]["SpotifyTrack"];
            /** Format: date-time */
            played_at?: string;
        };
        SpotifyTrack: {
            title: string;
            url: string;
            artists: components["schemas"]["SpotifyName"][];
            duration?: string;
            album?: components["schemas"]["SpotifyAlbum"];
        };
        StartSpotifyLinkRequest: Record<string, never>;
        StartSpotifyLinkResponse: {
            authorize_url: string;
        };
        Status: {
            /** Format: int32 */
            code: number;
            message: string;
            details: components["schemas"]["Any"][];
        };
        /**
         * @default TAG_SORT_UNSPECIFIED
         * @enum {string}
         */
        TagSort: "TAG_SORT_UNSPECIFIED" | "TAG_SORT_NAME" | "TAG_SORT_MOST_RELEASES";
        /**
         * @default TAG_SOURCE_UNSPECIFIED
         * @enum {string}
         */
        TagSource: "TAG_SOURCE_UNSPECIFIED" | "TAG_SOURCE_MUSICBRAINZ" | "TAG_SOURCE_MANUAL";
        TagStatistics: {
            tag?: components["schemas"]["v1.Tag"];
            /** Format: int32 */
            review_count: number;
            /** Format: double */
            average_score: number;
        };
        ToListenRelease: {
            release?: components["schemas"]["ReleaseSummary"];
            /** Format: date-time */
            saved_at?: string;
        };
        Tokens: {
            access_token: string;
            /** Format: date-time */
            access_token_expires_at?: string;
            refresh_token: string;
            /** Format: date-time */
            refresh_token_expires_at?: string;
        };
        TopicLag: {
            topic: string;
            /** Format: int64 */
            messages: string;
        };
        Track: {
            /** Format: int32 */
            position: number;
            number: string;
            title: string;
            duration?: string;
            artist_credits: components["schemas"]["ArtistCredit"][];
            recording_id: string;
        };
        TrackEdit: {
            /** Format: int32 */
            position: number;
            title?: string;
            duration?: string;
        };
        UnfollowUserResponse: Record<string, never>;
        UnmarkListenedResponse: Record<string, never>;
        UpdateArtistBody: {
            name?: string;
            sort_name?: string;
            bio?: components["schemas"]["SourcedText"];
        };
        UpdateArtistResponse: {
            artist?: components["schemas"]["Artist"];
        };
        UpdateListBody: {
            name?: string;
            description?: string;
        };
        UpdateListResponse: {
            list?: components["schemas"]["List"];
        };
        UpdateMeRequest: {
            display_name?: string;
            bio?: string;
        };
        UpdateMeResponse: {
            profile?: components["schemas"]["Profile"];
        };
        UpdateRecordLabelBody: {
            name?: string;
        };
        UpdateRecordLabelResponse: {
            record_label?: components["schemas"]["RecordLabel"];
        };
        UpdateReleaseBody: {
            title?: string;
            artist_credits?: components["schemas"]["ArtistCreditsEdit"];
            type?: components["schemas"]["ReleaseType"];
            secondary_types?: components["schemas"]["SecondaryTypesEdit"];
            release_date?: components["schemas"]["Date"];
            first_release_date?: components["schemas"]["Date"];
            disambiguation?: string;
            edition_note?: string;
            links?: components["schemas"]["LinksEdit"];
            description?: components["schemas"]["SourcedText"];
            duration?: string;
            media?: components["schemas"]["MediaEdit"];
            record_labels?: components["schemas"]["RecordLabelsEdit"];
        };
        UpdateReleaseResponse: {
            release?: components["schemas"]["Release"];
        };
        UpdateTagBody: {
            name?: string;
        };
        UpdateTagResponse: {
            tag?: components["schemas"]["v1.Tag"];
        };
        UpdateUserBody: {
            username?: string;
            display_name?: string;
            password?: string;
            disabled?: boolean;
            bio?: string;
        };
        UpdateUserResponse: {
            user?: components["schemas"]["User"];
        };
        User: {
            profile?: components["schemas"]["Profile"];
            admin: boolean;
            disabled: boolean;
            /** Format: date-time */
            created_at?: string;
            /** Format: date-time */
            login_blocked_until?: string;
        };
        UserSummary: {
            id: string;
            username: string;
            display_name: string;
            picture_url: string;
        };
        "v1.Tag": {
            id: string;
            name: string;
            /** Format: int32 */
            release_count: number;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    AdminService_UpdateArtist: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateArtistBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UpdateArtistResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ListArtistEdits: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListArtistEditsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ResetArtistFields: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResetArtistFieldsBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ResetArtistFieldsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_SetArtistImage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetArtistImageBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SetArtistImageResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_DeleteArtistImage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteArtistImageResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_GetIngestStatus: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetIngestStatusResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ListReleaseGroupEditions: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListReleaseGroupEditionsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_SearchMetadata: {
        parameters: {
            query?: {
                q?: string;
                page_size?: number;
                page_token?: string;
                type?: "METADATA_SEARCH_TYPE_UNSPECIFIED" | "METADATA_SEARCH_TYPE_ALBUM" | "METADATA_SEARCH_TYPE_EP" | "METADATA_SEARCH_TYPE_SINGLE" | "METADATA_SEARCH_TYPE_TRACK" | "METADATA_SEARCH_TYPE_ARTIST";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SearchMetadataResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ListPendingItems: {
        parameters: {
            query?: {
                kinds?: ("PENDING_KIND_UNSPECIFIED" | "PENDING_KIND_UNMATCHED_RELEASE" | "PENDING_KIND_MISSING_COVER" | "PENDING_KIND_REVIEW_WITHOUT_SCORE")[];
                statuses?: ("PENDING_STATUS_UNSPECIFIED" | "PENDING_STATUS_RETRYING" | "PENDING_STATUS_ESCALATED" | "PENDING_STATUS_RESOLVED" | "PENDING_STATUS_DISMISSED")[];
                sources?: string[];
                /**
                 * @description Year of the date. Must be from 1 to 9999, or 0 to specify a date without
                 *     a year.
                 */
                "created_from.year"?: number;
                /**
                 * @description Month of a year. Must be from 1 to 12, or 0 to specify a year without a
                 *     month and day.
                 */
                "created_from.month"?: number;
                /**
                 * @description Day of a month. Must be from 1 to 31 and valid for the year and month, or 0
                 *     to specify a year by itself or a year and month where the day isn't
                 *     significant.
                 */
                "created_from.day"?: number;
                /**
                 * @description Year of the date. Must be from 1 to 9999, or 0 to specify a date without
                 *     a year.
                 */
                "created_to.year"?: number;
                /**
                 * @description Month of a year. Must be from 1 to 12, or 0 to specify a year without a
                 *     month and day.
                 */
                "created_to.month"?: number;
                /**
                 * @description Day of a month. Must be from 1 to 31 and valid for the year and month, or 0
                 *     to specify a year by itself or a year and month where the day isn't
                 *     significant.
                 */
                "created_to.day"?: number;
                page_size?: number;
                page_token?: string;
                q?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListPendingItemsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_DismissPendingItems: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DismissPendingItemsRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DismissPendingItemsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_GetPendingFilters: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetPendingFiltersResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_RetryPendingItems: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RetryPendingItemsRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RetryPendingItemsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_GetPendingItem: {
        parameters: {
            query?: {
                without_candidates?: boolean;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetPendingItemResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ListPendingItemCandidates: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListPendingItemCandidatesResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_DismissPendingItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DismissPendingItemBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DismissPendingItemResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ResolvePendingItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResolvePendingItemBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ResolvePendingItemResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_RestorePendingItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RestorePendingItemBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RestorePendingItemResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_RetryPendingItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RetryPendingItemBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RetryPendingItemResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ListQueueFailures: {
        parameters: {
            query?: {
                kind?: "BACKGROUND_QUEUE_KIND_UNSPECIFIED" | "BACKGROUND_QUEUE_KIND_ARTIST_DETAILS" | "BACKGROUND_QUEUE_KIND_RELEASE_LABELS" | "BACKGROUND_QUEUE_KIND_LABEL_DETAILS" | "BACKGROUND_QUEUE_KIND_COVERS" | "BACKGROUND_QUEUE_KIND_SMALL_COVERS" | "BACKGROUND_QUEUE_KIND_ARTIST_PHOTOS" | "BACKGROUND_QUEUE_KIND_RELEASE_DETAILS";
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListQueueFailuresResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_RetryQueueFailures: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RetryQueueFailuresRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RetryQueueFailuresResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_UpdateRecordLabel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateRecordLabelBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UpdateRecordLabelResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_MergeRecordLabel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MergeRecordLabelBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MergeRecordLabelResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_AddRelease: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddReleaseRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AddReleaseResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_DeleteRelease: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteReleaseResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_UpdateRelease: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateReleaseBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UpdateReleaseResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_RematchRelease: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RematchReleaseBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RematchReleaseResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ListCovers: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListCoversResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_AddCover: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddCoverBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AddCoverResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_DeleteCover: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
                cover_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteCoverResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ShowCover: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
                cover_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ShowCoverBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ShowCoverResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_GetMetadataDiff: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetMetadataDiffResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ApplyMetadataDiff: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApplyMetadataDiffBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApplyMetadataDiffResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_AddReleaseTag: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddReleaseTagBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AddReleaseTagResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_RemoveReleaseTag: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
                tag_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RemoveReleaseTagResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ListReviews: {
        parameters: {
            query?: {
                q?: string;
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListReviewsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_DeleteUserReview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteUserReviewResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ListScrapeJobs: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListScrapeJobsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_DeleteTag: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteTagResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_UpdateTag: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateTagBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UpdateTagResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_MergeTag: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MergeTagBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MergeTagResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_ListUsers: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                q?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListUsersResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_CreateUser: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateUserRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateUserResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_GetUserAccount: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetUserAccountResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_UpdateUser: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateUserBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UpdateUserResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_LiftLoginBlock: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LiftLoginBlockResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AdminService_DeleteUserPicture: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteUserPictureResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_ListArtists: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListArtistsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_GetArtist: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetArtistResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_ListArtistReleases: {
        parameters: {
            query?: {
                types?: ("RELEASE_TYPE_UNSPECIFIED" | "RELEASE_TYPE_ALBUM" | "RELEASE_TYPE_EP" | "RELEASE_TYPE_SINGLE" | "RELEASE_TYPE_BROADCAST" | "RELEASE_TYPE_OTHER" | "RELEASE_TYPE_TRACK")[];
                sort?: "RELEASE_SORT_UNSPECIFIED" | "RELEASE_SORT_NEWEST" | "RELEASE_SORT_OLDEST" | "RELEASE_SORT_TITLE" | "RELEASE_SORT_HIGHEST_SCORE" | "RELEASE_SORT_RECENTLY_ADDED";
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListArtistReleasesResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_Login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_Logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LogoutRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LogoutResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_RefreshToken: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefreshTokenRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RefreshTokenResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListChartYears: {
        parameters: {
            query?: {
                kind?: "CHART_KIND_UNSPECIFIED" | "CHART_KIND_ALBUM" | "CHART_KIND_TRACK";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListChartYearsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListCharts: {
        parameters: {
            query?: {
                year?: number;
                kind?: "CHART_KIND_UNSPECIFIED" | "CHART_KIND_ALBUM" | "CHART_KIND_TRACK";
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListChartsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_CreateList: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateListRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateListResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_GetList: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetListResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_DeleteList: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteListResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_UpdateList: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateListBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UpdateListResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListListItems: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path: {
                list_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListListItemsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_AddListItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                list_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddListItemBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AddListItemResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_RemoveListItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                list_id: string;
                item_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RemoveListItemResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_MoveListItem: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                list_id: string;
                item_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MoveListItemBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MoveListItemResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_GetMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetMeResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_UpdateMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMeRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UpdateMeResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SocialService_ExportMyData: {
        parameters: {
            query?: {
                kind?: "EXPORT_KIND_UNSPECIFIED" | "EXPORT_KIND_REVIEWS" | "EXPORT_KIND_LISTENED" | "EXPORT_KIND_LISTS";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExportMyDataResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SocialService_ListFeed: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListFeedResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SocialService_GetFollowState: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetFollowStateResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SocialService_FollowUser: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FollowUserResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SocialService_UnfollowUser: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnfollowUserResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListListened: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListListenedResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListMyLists: {
        parameters: {
            query?: {
                release_id?: string;
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListMyListsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_ChangePassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangePasswordRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChangePasswordResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_SetPicture: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetPictureRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SetPictureResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_DeletePicture: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeletePictureResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListMyReleaseStates: {
        parameters: {
            query?: {
                release_ids?: string[];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListMyReleaseStatesResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_ListSessions: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListSessionsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_EndOtherSessions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EndOtherSessionsRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndOtherSessionsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_EndSession: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndSessionResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SpotifyService_GetSpotifyLink: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetSpotifyLinkResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SpotifyService_DeleteSpotifyLink: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteSpotifyLinkResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SpotifyService_StartSpotifyLink: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StartSpotifyLinkRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StartSpotifyLinkResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SpotifyService_CompleteSpotifyLink: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CompleteSpotifyLinkRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompleteSpotifyLinkResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SpotifyService_ListSpotifyPlays: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListSpotifyPlaysResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SpotifyService_AddSpotifyRelease: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddSpotifyReleaseRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AddSpotifyReleaseResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListToListen: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListToListenResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_ListNewMusic: {
        parameters: {
            query?: {
                sources?: string[];
                special_labels?: string[];
                types?: ("RELEASE_TYPE_UNSPECIFIED" | "RELEASE_TYPE_ALBUM" | "RELEASE_TYPE_EP" | "RELEASE_TYPE_SINGLE" | "RELEASE_TYPE_BROADCAST" | "RELEASE_TYPE_OTHER" | "RELEASE_TYPE_TRACK")[];
                /**
                 * @description Year of the date. Must be from 1 to 9999, or 0 to specify a date without
                 *     a year.
                 */
                "published_from.year"?: number;
                /**
                 * @description Month of a year. Must be from 1 to 12, or 0 to specify a year without a
                 *     month and day.
                 */
                "published_from.month"?: number;
                /**
                 * @description Day of a month. Must be from 1 to 31 and valid for the year and month, or 0
                 *     to specify a year by itself or a year and month where the day isn't
                 *     significant.
                 */
                "published_from.day"?: number;
                /**
                 * @description Year of the date. Must be from 1 to 9999, or 0 to specify a date without
                 *     a year.
                 */
                "published_to.year"?: number;
                /**
                 * @description Month of a year. Must be from 1 to 12, or 0 to specify a year without a
                 *     month and day.
                 */
                "published_to.month"?: number;
                /**
                 * @description Day of a month. Must be from 1 to 31 and valid for the year and month, or 0
                 *     to specify a year by itself or a year and month where the day isn't
                 *     significant.
                 */
                "published_to.day"?: number;
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListNewMusicResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_GetNewMusicFilters: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetNewMusicFiltersResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_ListRecordLabels: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                sort?: "RECORD_LABEL_SORT_UNSPECIFIED" | "RECORD_LABEL_SORT_NAME" | "RECORD_LABEL_SORT_MOST_RELEASES";
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListRecordLabelsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_GetRecordLabel: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetRecordLabelResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_ListRecordLabelReleases: {
        parameters: {
            query?: {
                types?: ("RELEASE_TYPE_UNSPECIFIED" | "RELEASE_TYPE_ALBUM" | "RELEASE_TYPE_EP" | "RELEASE_TYPE_SINGLE" | "RELEASE_TYPE_BROADCAST" | "RELEASE_TYPE_OTHER" | "RELEASE_TYPE_TRACK")[];
                sort?: "RELEASE_SORT_UNSPECIFIED" | "RELEASE_SORT_NEWEST" | "RELEASE_SORT_OLDEST" | "RELEASE_SORT_TITLE" | "RELEASE_SORT_HIGHEST_SCORE" | "RELEASE_SORT_RECENTLY_ADDED";
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListRecordLabelReleasesResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_ListReleases: {
        parameters: {
            query?: {
                artist_id?: string;
                tag_id?: string;
                types?: ("RELEASE_TYPE_UNSPECIFIED" | "RELEASE_TYPE_ALBUM" | "RELEASE_TYPE_EP" | "RELEASE_TYPE_SINGLE" | "RELEASE_TYPE_BROADCAST" | "RELEASE_TYPE_OTHER" | "RELEASE_TYPE_TRACK")[];
                /**
                 * @description Year of the date. Must be from 1 to 9999, or 0 to specify a date without
                 *     a year.
                 */
                "released_from.year"?: number;
                /**
                 * @description Month of a year. Must be from 1 to 12, or 0 to specify a year without a
                 *     month and day.
                 */
                "released_from.month"?: number;
                /**
                 * @description Day of a month. Must be from 1 to 31 and valid for the year and month, or 0
                 *     to specify a year by itself or a year and month where the day isn't
                 *     significant.
                 */
                "released_from.day"?: number;
                /**
                 * @description Year of the date. Must be from 1 to 9999, or 0 to specify a date without
                 *     a year.
                 */
                "released_to.year"?: number;
                /**
                 * @description Month of a year. Must be from 1 to 12, or 0 to specify a year without a
                 *     month and day.
                 */
                "released_to.month"?: number;
                /**
                 * @description Day of a month. Must be from 1 to 31 and valid for the year and month, or 0
                 *     to specify a year by itself or a year and month where the day isn't
                 *     significant.
                 */
                "released_to.day"?: number;
                musicbrainz_id?: string;
                sort?: "RELEASE_SORT_UNSPECIFIED" | "RELEASE_SORT_NEWEST" | "RELEASE_SORT_OLDEST" | "RELEASE_SORT_TITLE" | "RELEASE_SORT_HIGHEST_SCORE" | "RELEASE_SORT_RECENTLY_ADDED";
                page_size?: number;
                page_token?: string;
                page?: number;
                record_label_id?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListReleasesResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_GetRelease: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetReleaseResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_MarkListened: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarkListenedResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_UnmarkListened: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnmarkListenedResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_PutReview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PutReviewBody"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PutReviewResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_DeleteReview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeleteReviewResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListReleaseReviews: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListReleaseReviewsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_SaveToListen: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SaveToListenResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_RemoveToListen: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                release_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RemoveToListenResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListRecentReviews: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListRecentReviewsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_GetReview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetReviewResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_Search: {
        parameters: {
            query?: {
                q?: string;
                types?: ("SEARCH_TYPE_UNSPECIFIED" | "SEARCH_TYPE_RELEASE" | "SEARCH_TYPE_ARTIST" | "SEARCH_TYPE_TAG" | "SEARCH_TYPE_LIST" | "SEARCH_TYPE_RECORD_LABEL")[];
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SearchResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_ListTags: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                sort?: "TAG_SORT_UNSPECIFIED" | "TAG_SORT_NAME" | "TAG_SORT_MOST_RELEASES";
                page?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListTagsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_GetTag: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetTagResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    CatalogService_ListTagReleases: {
        parameters: {
            query?: {
                types?: ("RELEASE_TYPE_UNSPECIFIED" | "RELEASE_TYPE_ALBUM" | "RELEASE_TYPE_EP" | "RELEASE_TYPE_SINGLE" | "RELEASE_TYPE_BROADCAST" | "RELEASE_TYPE_OTHER" | "RELEASE_TYPE_TRACK")[];
                sort?: "RELEASE_SORT_UNSPECIFIED" | "RELEASE_SORT_NEWEST" | "RELEASE_SORT_OLDEST" | "RELEASE_SORT_TITLE" | "RELEASE_SORT_HIGHEST_SCORE" | "RELEASE_SORT_RECENTLY_ADDED";
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListTagReleasesResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    AccountService_CreateUpload: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateUploadRequest"];
            };
        };
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateUploadResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_GetUserByUsername: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                username: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetUserByUsernameResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_GetUser: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetUserResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListUserChartYears: {
        parameters: {
            query?: {
                kind?: "CHART_KIND_UNSPECIFIED" | "CHART_KIND_ALBUM" | "CHART_KIND_TRACK";
            };
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListUserChartYearsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListUserCharts: {
        parameters: {
            query?: {
                year?: number;
                page_size?: number;
                page_token?: string;
                kind?: "CHART_KIND_UNSPECIFIED" | "CHART_KIND_ALBUM" | "CHART_KIND_TRACK";
                page?: number;
            };
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListUserChartsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SocialService_ListFollowers: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListFollowersResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SocialService_ListFollowing: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListFollowingResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListUserLists: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListUserListsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    LibraryService_ListUserReviews: {
        parameters: {
            query?: {
                page_size?: number;
                page_token?: string;
                page?: number;
            };
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListUserReviewsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    SocialService_GetUserStatistics: {
        parameters: {
            query?: {
                year?: number;
            };
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description A successful response. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GetUserStatisticsResponse"];
                };
            };
            /** @description An unexpected error response. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
}
