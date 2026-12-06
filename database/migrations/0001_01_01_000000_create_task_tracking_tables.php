<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // People are identified by the ID they have in the staff directory.
        Schema::create('staff_members', function (Blueprint $table) {
            $table->id();
            $table->string('directory_id')->unique();
            $table->string('display_name');
            $table->string('email')->nullable()->unique();
            $table->boolean('is_admin')->default(false);
            $table->boolean('tutorial_disabled')->default(false);
            $table->timestamps();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });

        Schema::create('projects', function (Blueprint $table) {
            $table->string('project_code')->primary();
            $table->string('project_name');
            $table->string('director_name');
            $table->string('manager_name')->nullable();
            $table->string('is_live');
            $table->string('director_email')->nullable();
            $table->string('manager_email')->nullable();
            $table->string('client_type')->nullable();
            $table->string('project_type')->nullable();
            $table->string('sector')->nullable();
            $table->boolean('demo')->default(false);
            $table->dateTime('start_date')->nullable();
            $table->string('group_code', 25)->nullable();
            $table->string('original_fee')->nullable();
            $table->string('forecast_fee')->nullable();
        });

        Schema::create('requesting_groups', function (Blueprint $table) {
            $table->string('project_code');
            $table->string('group_code');
            $table->primary(['project_code', 'group_code']);
        });

        Schema::create('favorite_projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('directory_id');
            $table->foreignId('project_code');
        });

        Schema::create('statuses', function (Blueprint $table) {
            $table->id();
            $table->text('name');
            $table->timestamps();
            $table->boolean('pmOnly')->default(false);
            $table->boolean('mustBeChecked')->default(false);
        });

        Schema::create('disciplines', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('stub');
            $table->timestamps();
        });

        Schema::create('discipline_admin', function (Blueprint $table) {
            $table->id();
            $table->foreignId('staff_member_id')->constrained()->cascadeOnDelete();
            $table->foreignId('discipline_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('project_disciplines', function (Blueprint $table) {
            $table->id();
            $table->string('project_code');
            $table->foreignId('discipline_id')->constrained();
            $table->foreignId('lead_id')->nullable()->constrained('staff_members')->cascadeOnUpdate();
            $table->timestamps();

            $table->foreign('project_code')->references('project_code')->on('projects')->cascadeOnUpdate();
            $table->unique(['discipline_id', 'project_code']);
        });

        Schema::create('project_categories', function (Blueprint $table) {
            $table->id();
            $table->integer('project_id');
            $table->string('name', 50);
            $table->timestamps();
        });

        Schema::create('stages', function (Blueprint $table) {
            $table->id();
            $table->text('title');
            $table->text('project_code');
            $table->integer('listOrder')->default(0);
            $table->timestamps();
            $table->boolean('locked')->default(false);
        });

        Schema::create('task_levels', function (Blueprint $table) {
            $table->id();
            $table->text('name');
            $table->string('path');
            $table->integer('order')->default(1);
            $table->string('project_code');
            $table->timestamps();

            $table->unique(['path', 'project_code']);
        });

        Schema::create('action_logs', function (Blueprint $table) {
            $table->id();
            $table->text('project_code');
            $table->text('action');
            $table->text('comment')->nullable();
            $table->boolean('completed');
            $table->unsignedBigInteger('stage_id');
            $table->timestamps();
            $table->dateTime('completed_date')->nullable();
            $table->text('response')->nullable();
            $table->dateTime('raised_date')->nullable();
            $table->dateTime('actionby_date')->nullable();
            $table->boolean('pm_closeout')->default(false);
            $table->unsignedBigInteger('status_id');
            $table->enum('priority', ['Low', 'Medium', 'High'])->nullable();
            $table->text('filepath')->nullable();
            $table->dateTime('checked_date')->nullable();
            $table->foreignId('tasklevel_id')->nullable()->constrained('task_levels')->cascadeOnDelete();
            $table->foreignId('assignee_id')->nullable()->constrained('staff_members');
            $table->foreignId('checker_id')->nullable()->constrained('staff_members');
            $table->text('category')->nullable();
            $table->text('task_plan')->nullable();
            $table->foreignId('discipline_id')->nullable()->constrained()->cascadeOnUpdate()->restrictOnDelete();
        });

        foreach (['action_log_expert', 'action_log_peer'] as $pivot) {
            Schema::create($pivot, function (Blueprint $table) {
                $table->id();
                $table->timestamps();
                $table->foreignId('action_log_id')->constrained();
                $table->foreignId('staff_member_id')->constrained();
                $table->unique(['action_log_id', 'staff_member_id']);
            });
        }

        Schema::create('tag_schemes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('discipline_id')->constrained();
            $table->integer('version');
            $table->timestamps();
        });

        Schema::create('tags', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tag_scheme_id');
            $table->string('name');
            $table->integer('order')->default(0);
            $table->boolean('other_allowed');
            $table->timestamps();
        });

        Schema::create('tag_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tag_id');
            $table->string('value');
            $table->boolean('default');
            $table->string('path');
            $table->integer('order')->default(0);
            $table->timestamps();
        });

        Schema::create('action_log_tag_option', function (Blueprint $table) {
            $table->id();
            $table->foreignId('action_log_id')->constrained();
            $table->foreignId('tag_option_id')->constrained();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach ([
            'action_log_tag_option', 'tag_options', 'tags', 'tag_schemes', 'action_log_peer', 'action_log_expert',
            'action_logs', 'task_levels', 'stages', 'project_categories', 'project_disciplines', 'discipline_admin',
            'disciplines', 'statuses', 'favorite_projects', 'requesting_groups', 'projects', 'sessions', 'staff_members',
        ] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
