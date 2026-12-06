<?php

namespace App\Services;

use App\Models\Tag;
use App\Models\TagOption;
use App\Models\TagScheme;
use Illuminate\Support\Facades\DB;

class TagSchemeService
{
    public function getLatestScheme(int $disciplineId): ?TagScheme
    {
        return TagScheme::where('discipline_id', $disciplineId)
            ->orderByDesc('updated_at')
            ->limit(1)
            ->with(['tags', 'tags.tagOptions'])
            ->first();
    }

    public function getScheme(int $disciplineId, int $version): ?TagScheme
    {
        return TagScheme::where('discipline_id', $disciplineId)
            ->where('version', $version)
            ->orderByDesc('updated_at')
            ->limit(1)
            ->with(['tags', 'tags.tagOptions'])
            ->first();
    }

    public function createTagScheme(array $data, int $disciplineId): TagScheme
    {
        return DB::transaction(function () use ($data, $disciplineId) {
            $tagScheme = $this->createScheme($disciplineId);

            foreach ($data as $index => $tagData) {
                if (! is_numeric($index)) {
                    continue;
                }

                $tag = $this->createTag($tagScheme->id, $tagData['name'], $index, isset($tagData['other_allowed']));

                if (isset($tagData['options']) && is_array($tagData['options'])) {
                    $this->processTagOptions($tagData['options'], $tag, '');
                }
            }

            return $tagScheme;
        });
    }

    public function createScheme(int $disciplineId): TagScheme
    {
        $tagScheme = new TagScheme;
        $tagScheme->discipline_id = $disciplineId;
        $latestVersion = TagScheme::where('discipline_id', $disciplineId)->max('version') ?? 0;
        $tagScheme->version = $latestVersion + 1;
        $tagScheme->save();

        return $tagScheme;
    }

    public function createTag(int $schemeId, string $name, int $order, bool $otherAllowed)
    {
        $tag = new Tag;
        $tag->tag_scheme_id = $schemeId;
        $tag->name = $name;
        $tag->order = $order;
        $tag->other_allowed = $otherAllowed;
        $tag->save();

        return $tag;
    }

    public function processTagOptions(array $options, Tag $tag, string $parentPath, int $order = 0): void
    {
        foreach ($options as $index => $optionData) {
            if (! isset($optionData['name'])) {
                continue;
            }

            $tagOption = new TagOption;
            $tagOption->tag_id = $tag->id;
            $tagOption->value = $optionData['name'];
            $tagOption->default = isset($optionData['default']) && $optionData['default'] ? true : false;
            $tagOption->order = $order + $index;
            $tagOption->path = '';
            $tagOption->save();

            $currentPath = $parentPath ? $parentPath . '/' . $tagOption->id : (string) $tagOption->id;
            $tagOption->path = $currentPath;
            $tagOption->save();

            if (isset($optionData['options']) && is_array($optionData['options'])) {
                $this->processTagOptions($optionData['options'], $tag, $currentPath, 0);
            }
        }
    }
}
