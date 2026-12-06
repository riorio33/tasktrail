<?php

namespace App\Http\Resources;

use App\Models\TagOption;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TagResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $options = $this->whenLoaded('tagOptions');

        $rootOptions = $options->filter(function ($option) {
            return ! str_contains($option->path, '/');
        })->values();

        $nestedOptions = $rootOptions->map(function ($rootOption) use ($options) {
            return $this->buildNestedOption($rootOption, $options);
        });

        return [
            'id' => $this->id,
            'name' => $this->name,
            'options' => $nestedOptions,
            'other_allowed' => $this->other_allowed,
            'tag_scheme_id' => $this->tag_scheme_id,
            'updated_at' => $this->updated_at,
            'created_at' => $this->created_at,
        ];
    }

    private function buildNestedOption(TagOption $option, Collection $allOptions)
    {
        $result = [
            'id' => $option->id,
            'value' => $option->value,
            'default' => (bool) $option->default,
            'order' => $option->order,
            'path' => $option->path,
            'tag_id' => $option->tag_id,
            'updated_at' => $this->updated_at,
            'created_at' => $this->created_at,
        ];

        // Find children of this option
        $childPath = $option->path.'/';
        $children = $allOptions->filter(function ($opt) use ($childPath, $option) {
            // Direct children only: path starts with parent path + / and doesn't have additional /
            $isDirectChild = strpos($opt->path, $childPath) === 0 &&
                            substr_count($opt->path, '/') === substr_count($option->path, '/') + 1;

            return $isDirectChild;
        });

        if ($children->count() > 0) {
            $result['options'] = $children->map(function ($child) use ($allOptions) {
                return $this->buildNestedOption($child, $allOptions);
            })->values()->toArray();
        } else {
            $result['options'] = null;
        }

        return $result;
    }
}
