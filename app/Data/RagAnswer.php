<?php

namespace App\Data;

class RagAnswer
{
    /**
     * @param  list<array{title: string}>  $sources
     */
    public function __construct(
        public readonly ?string $answer,
        public readonly ?string $source,
        public readonly array $sources,
    ) {}

    public static function notFound(): self
    {
        return new self(answer: null, source: null, sources: []);
    }
}
