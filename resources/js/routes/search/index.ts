import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
export const show = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
show.url = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { current_team: args }
    }

    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "current_team",
    ])

    const parsedArgs = {
        current_team: args?.current_team ?? '$currentTeam',
    }

    return show.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
show.get = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
show.head = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
const showForm = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
showForm.get = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
showForm.head = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\SearchController::__invoke
* @see app/Http/Controllers/SearchController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
export const store = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/{current_team?}/search',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SearchController::__invoke
* @see app/Http/Controllers/SearchController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
store.url = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { current_team: args }
    }

    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "current_team",
    ])

    const parsedArgs = {
        current_team: args?.current_team ?? '$currentTeam',
    }

    return store.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SearchController::__invoke
* @see app/Http/Controllers/SearchController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
store.post = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\SearchController::__invoke
* @see app/Http/Controllers/SearchController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
const storeForm = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\SearchController::__invoke
* @see app/Http/Controllers/SearchController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
storeForm.post = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

const search = {
    show: Object.assign(show, show),
    store: Object.assign(store, store),
}

export default search