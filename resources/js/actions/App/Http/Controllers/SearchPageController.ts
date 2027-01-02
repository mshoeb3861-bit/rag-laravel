import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
const SearchPageController = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: SearchPageController.url(args, options),
    method: 'get',
})

SearchPageController.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
SearchPageController.url = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return SearchPageController.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
SearchPageController.get = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: SearchPageController.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
SearchPageController.head = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: SearchPageController.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
const SearchPageControllerForm = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: SearchPageController.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
SearchPageControllerForm.get = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: SearchPageController.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\SearchPageController::__invoke
* @see app/Http/Controllers/SearchPageController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
SearchPageControllerForm.head = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: SearchPageController.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

SearchPageController.form = SearchPageControllerForm

export default SearchPageController