import DashboardController from './DashboardController'
import DocumentController from './DocumentController'
import DocumentUploadController from './DocumentUploadController'
import SearchPageController from './SearchPageController'
import SearchController from './SearchController'
import Teams from './Teams'
import Settings from './Settings'

const Controllers = {
    DashboardController: Object.assign(DashboardController, DashboardController),
    DocumentController: Object.assign(DocumentController, DocumentController),
    DocumentUploadController: Object.assign(DocumentUploadController, DocumentUploadController),
    SearchPageController: Object.assign(SearchPageController, SearchPageController),
    SearchController: Object.assign(SearchController, SearchController),
    Teams: Object.assign(Teams, Teams),
    Settings: Object.assign(Settings, Settings),
}

export default Controllers