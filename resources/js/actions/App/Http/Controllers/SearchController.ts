import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SearchController::__invoke
* @see app/Http/Controllers/SearchController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
const SearchController = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: SearchController.url(args, options),
    method: 'post',
})

SearchController.definition = {
    methods: ["post"],
    url: '/{current_team?}/search',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SearchController::__invoke
* @see app/Http/Controllers/SearchController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
SearchController.url = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return SearchController.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\SearchController::__invoke
* @see app/Http/Controllers/SearchController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
SearchController.post = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: SearchController.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\SearchController::__invoke
* @see app/Http/Controllers/SearchController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
const SearchControllerForm = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: SearchController.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\SearchController::__invoke
* @see app/Http/Controllers/SearchController.php:11
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/search'
*/
SearchControllerForm.post = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: SearchController.url(args, options),
    method: 'post',
})

SearchController.form = SearchControllerForm

export default SearchController