<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rag_caches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('question');
            $table->text('answer');
            $table->string('source')->default('documents');
            $table->json('sources')->nullable();
            $table->vector('question_embedding', 1536);
            $table->timestamp('expires_at')->index();
            $table->timestamps();
        });

        DB::statement(
            'CREATE INDEX rag_caches_question_embedding_hnsw_index '.
            'ON rag_caches USING hnsw (question_embedding vector_cosine_ops)'
        );
    }

    public function down(): void
    {
        Schema::dropIfExists('rag_caches');
    }
};
