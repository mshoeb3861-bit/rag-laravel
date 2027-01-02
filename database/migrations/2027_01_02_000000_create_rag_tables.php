<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement('CREATE EXTENSION IF NOT EXISTS vector');

        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->text('file_path');
            $table->string('status')->default('pending');
            $table->timestamps();

            $table->index(['user_id', 'status']);
        });

        DB::statement(
            "ALTER TABLE documents ADD CONSTRAINT documents_status_check CHECK (status IN ('pending', 'ready', 'failed'))"
        );

        Schema::create('document_chunks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('document_id')->constrained()->cascadeOnDelete();
            $table->text('content');
            $table->unsignedInteger('chunk_index');
            $table->timestamps();

            $table->unique(['document_id', 'chunk_index']);
        });

        DB::statement('ALTER TABLE document_chunks ADD COLUMN embedding vector(1536)');
        DB::statement(
            'CREATE INDEX document_chunks_embedding_hnsw_idx ON document_chunks USING hnsw (embedding vector_cosine_ops) WHERE embedding IS NOT NULL'
        );

        Schema::create('rag_caches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('question');
            $table->text('answer');
            $table->jsonb('source')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();
        });

        DB::statement('ALTER TABLE rag_caches ADD COLUMN embedding vector(1536)');
        DB::statement(
            'CREATE INDEX rag_caches_embedding_hnsw_idx ON rag_caches USING hnsw (embedding vector_cosine_ops) WHERE embedding IS NOT NULL'
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rag_caches');
        Schema::dropIfExists('document_chunks');
        Schema::dropIfExists('documents');
    }
};
