# RAG Project: 10 Development Plans and Test Cases

Work through the plans in dependency order. A plan is complete only when its "Done when" line is true and its tests pass. Owners are suggestions.

## Progress

| Plan | Name                      | Owner              | Depends on   |
| ---- | ------------------------- | ------------------ | ------------ |
| 1    | Project setup             | Backend            | None         |
| 2    | Database and models       | Backend            | Plan 1       |
| 3    | File upload               | Frontend + backend | Plan 2       |
| 4    | Processing and embeddings | Backend            | Plan 3       |
| 5    | Document list and delete  | Frontend + backend | Plan 4       |
| 6    | Retrieval and answer      | Backend            | Plan 4       |
| 7    | Search page               | Frontend           | Plan 6       |
| 8    | RAG cache                 | Backend            | Plans 5, 6   |
| 9    | External MCP fallback     | Backend            | Plan 6       |
| 10   | Final testing and release | Whole team         | Plans 1 to 9 |

## Plan 1: Project setup

- **Owner:** Backend
- **Depends on:** None
- **Goal:** Everyone can run the same project.

### Tasks

- [ ] Share the repository and .env.example (no real keys).
- [ ] Connect PostgreSQL and enable pgvector.
- [ ] Install laravel/ai, laravel/mcp and smalot/pdfparser; publish the AI config and migrate.
- [ ] Choose the AI provider and add its key locally.

**Done when:** A new developer can set up and run the project from the README.

### Test cases

| ID     | Scenario           | Steps                                                   | Expected result                                  | Result |
| ------ | ------------------ | ------------------------------------------------------- | ------------------------------------------------ | ------ |
| TC01-1 | Fresh setup        | Clone, install, migrate, run composer run dev           | App opens with no errors                         |        |
| TC01-2 | Login works        | Register, log out, log in                               | Dashboard is shown                               |        |
| TC01-3 | pgvector available | Run the migration that enables the extension            | Extension exists in the database                 |        |
| TC01-4 | AI key works       | Embed one short sentence in tinker with 1536 dimensions | A list of 1536 numbers is returned               |        |
| TC01-5 | Wrong AI key       | Set an invalid key and repeat                           | Clear authentication error; key is not displayed |        |

## Plan 2: Database and models

- **Owner:** Backend
- **Depends on:** Plan 1
- **Goal:** Tables and relationships are ready.

### Tasks

- [ ] Create migrations for documents, document_chunks and rag_caches.
- [ ] Add models, AsVector casts and relationships (user documents, document chunks).
- [ ] Add a factory for test data.

**Done when:** Migrations run forward and back without errors.

### Test cases

| ID     | Scenario              | Steps                                       | Expected result          | Result |
| ------ | --------------------- | ------------------------------------------- | ------------------------ | ------ |
| TC02-1 | Migrate and roll back | Run migrate, rollback, migrate              | All succeed              |        |
| TC02-2 | Save a vector         | Create a chunk with a 1536-number embedding | Saved and read back      |        |
| TC02-3 | Wrong vector size     | Save a chunk with 768 numbers               | Database rejects it      |        |
| TC02-4 | Cascade delete        | Delete a document that has chunks           | Its chunks are deleted   |        |
| TC02-5 | Relationships         | Load a user's documents and their chunks    | Only that user's records |        |

## Plan 3: File upload

- **Owner:** Frontend + backend
- **Depends on:** Plan 2
- **Goal:** Users can upload files safely.

### Tasks

- [ ] Build the upload page with a progress state.
- [ ] Validate type (PDF, TXT) and size (10 MB).
- [ ] Store on a private disk, create a pending record, dispatch the job.
- [ ] Set PHP upload limits to at least 10 MB.

**Done when:** A valid file is stored and shows status pending.

### Test cases

| ID     | Scenario   | Steps                                 | Expected result                   | Result |
| ------ | ---------- | ------------------------------------- | --------------------------------- | ------ |
| TC03-1 | Valid PDF  | Upload a 1 MB PDF                     | Saved with status pending         |        |
| TC03-2 | Wrong type | Upload an .exe file                   | Validation message, nothing saved |        |
| TC03-3 | Too large  | Upload a 15 MB PDF                    | Size message, nothing saved       |        |
| TC03-4 | No file    | Press Upload with no file             | Required message                  |        |
| TC03-5 | Logged out | Send the upload request without login | Redirect or 401, nothing saved    |        |

## Plan 4: Processing and embeddings

- **Owner:** Backend
- **Depends on:** Plan 3
- **Goal:** Files become searchable chunks.

### Tasks

- [ ] Extract text in ProcessDocument.
- [ ] Split into 800-character chunks with 100 overlap.
- [ ] Embed in batches of 50 and save.
- [ ] Set ready or failed; make retries remove old chunks first.

**Done when:** Uploaded files reach ready or failed, never stay pending while the worker runs.

### Test cases

| ID     | Scenario              | Steps                              | Expected result             | Result |
| ------ | --------------------- | ---------------------------------- | --------------------------- | ------ |
| TC04-1 | Normal file           | Upload a 5-page text PDF           | Status ready, chunks saved  |        |
| TC04-2 | Overlap               | Compare two neighbouring chunks    | Last 100 characters repeat  |        |
| TC04-3 | Empty or scanned file | Upload a PDF with no text          | Status failed with a reason |        |
| TC04-4 | AI service down       | Process with an invalid key        | Retries, then status failed |        |
| TC04-5 | Retry                 | Run the job twice for one document | No duplicate chunks         |        |
| TC04-6 | Non-English text      | Upload a Hindi TXT file in UTF-8   | Characters stay intact      |        |

## Plan 5: Document list and delete

- **Owner:** Frontend + backend
- **Depends on:** Plan 4
- **Goal:** Users manage their files.

### Tasks

- [ ] List title, status and date.
- [ ] Refresh status while processing.
- [ ] Delete the record, chunks, file and that user's cache.
- [ ] Add an ownership policy.

**Done when:** Users see and delete only their own files.

### Test cases

| ID     | Scenario                   | Steps                              | Expected result                 | Result |
| ------ | -------------------------- | ---------------------------------- | ------------------------------- | ------ |
| TC05-1 | List                       | Open the page as User A            | Only A's files                  |        |
| TC05-2 | Status update              | Upload and wait                    | pending changes to ready        |        |
| TC05-3 | Delete                     | Delete a ready file                | Record, chunks and file removed |        |
| TC05-4 | Delete another user's file | A sends delete for B's document ID | 403 or 404, file remains        |        |
| TC05-5 | Empty list                 | New user opens the page            | Friendly empty message          |        |

## Plan 6: Retrieval and answer

- **Owner:** Backend
- **Depends on:** Plan 4
- **Goal:** Answers come from the user's documents.

### Tasks

- [ ] Create RagService and RagAgent.
- [ ] Find the top 5 chunks for this user (similarity 0.5 to start).
- [ ] Reply NOT_FOUND when the context lacks the answer.

**Done when:** Known questions return correct answers.

### Test cases

| ID     | Scenario                   | Steps                                     | Expected result                          | Result |
| ------ | -------------------------- | ----------------------------------------- | ---------------------------------------- | ------ |
| TC06-1 | Answer exists              | Ask about a fact in an uploaded file      | Correct answer, source documents         |        |
| TC06-2 | Different wording          | Ask the same fact using other words       | Correct answer                           |        |
| TC06-3 | Answer missing             | Ask something unrelated                   | NOT_FOUND internally, no invented answer |        |
| TC06-4 | Privacy                    | B asks about a fact only in A's file      | Nothing from A's file                    |        |
| TC06-5 | Instructions inside a file | File says to ignore rules; ask a question | Agent does not obey the file             |        |

## Plan 7: Search page

- **Owner:** Frontend
- **Depends on:** Plan 6
- **Goal:** A simple, clear search screen.

### Tasks

- [ ] Add the POST /search endpoint with validation (3 to 500 characters).
- [ ] Show loading, answer, source and errors.
- [ ] Rate limit the route.

**Done when:** Every state (loading, answer, not found, error) is visible.

### Test cases

| ID     | Scenario      | Steps                           | Expected result                       | Result |
| ------ | ------------- | ------------------------------- | ------------------------------------- | ------ |
| TC07-1 | Normal search | Type a question and press Enter | Answer and source shown               |        |
| TC07-2 | Empty input   | Submit blank                    | Validation message, no AI call        |        |
| TC07-3 | Too long      | Submit 600 characters           | Validation message                    |        |
| TC07-4 | Double click  | Click Search twice quickly      | Only one request                      |        |
| TC07-5 | Rate limit    | Exceed the allowed requests     | Please-wait message                   |        |
| TC07-6 | Server error  | Force a 500 response            | Friendly message, button usable again |        |

## Plan 8: RAG cache

- **Owner:** Backend
- **Depends on:** Plans 5, 6
- **Goal:** Repeated questions are answered quickly.

### Tasks

- [ ] Check the cache before retrieval.
- [ ] Save answers with an expiry.
- [ ] Clear the user's cache when documents change.
- [ ] Start with similarity 0.95 and tune.

**Done when:** Repeated questions use the cache and stale answers are never returned.

### Test cases

| ID     | Scenario        | Steps                                        | Expected result                        | Result |
| ------ | --------------- | -------------------------------------------- | -------------------------------------- | ------ |
| TC08-1 | Repeat question | Ask the same question twice                  | Second source is cache                 |        |
| TC08-2 | Different year  | Ask about sales 2025, then sales 2026        | Second does not reuse the first answer |        |
| TC08-3 | Expired entry   | Move time past expiry and ask                | Fresh search runs                      |        |
| TC08-4 | New upload      | Cache an answer, upload an update, ask again | Fresh search runs                      |        |
| TC08-5 | Other user      | B asks A's cached question                   | A's answer is not returned             |        |

## Plan 9: External MCP fallback

- **Owner:** Backend
- **Depends on:** Plan 6
- **Goal:** Missing answers are looked up externally.

### Tasks

- [ ] Agree the MCP server and data rules.
- [ ] Create McpAgent with read-only tools.
- [ ] Add timeout and error handling.
- [ ] Do not cache failures; give MCP answers a short expiry.

**Done when:** Fallback works and failures are handled.

### Test cases

| ID     | Scenario            | Steps                                                   | Expected result                             | Result |
| ------ | ------------------- | ------------------------------------------------------- | ------------------------------------------- | ------ |
| TC09-1 | Fallback used       | Ask something not in documents but available externally | Source mcp                                  |        |
| TC09-2 | Fallback not needed | Ask something in documents                              | MCP is not called                           |        |
| TC09-3 | Nothing found       | Ask a nonsense question                                 | No answer found, not cached                 |        |
| TC09-4 | Server down or slow | Point to an unreachable URL                             | Friendly message within the timeout         |        |
| TC09-5 | Data leakage        | Inspect the outgoing request after a document miss      | Only the question is sent, no document text |        |

## Plan 10: Final testing and release

- **Owner:** Whole team
- **Depends on:** Plans 1 to 9
- **Goal:** The system is ready to use.

### Tasks

- [ ] Write Pest feature tests with faked AI responses.
- [ ] Run all scenarios on staging.
- [ ] Check logs, queue worker, backups and keys.
- [ ] Write a short user guide.

**Done when:** All tests pass and no serious bugs are open.

### Test cases

| ID     | Scenario       | Steps                                       | Expected result                        | Result |
| ------ | -------------- | ------------------------------------------- | -------------------------------------- | ------ |
| TC10-1 | End to end     | Upload, wait, search, repeat, delete        | Each step behaves as above             |        |
| TC10-2 | Parallel use   | 10 users search at once                     | No errors; response times recorded     |        |
| TC10-3 | Large file     | Upload a file close to 10 MB                | Completes or fails with a clear status |        |
| TC10-4 | Worker restart | Restart the worker during processing        | Job is retried, no duplicates          |        |
| TC10-5 | Secrets        | Search the repository and logs for API keys | None found                             |        |
