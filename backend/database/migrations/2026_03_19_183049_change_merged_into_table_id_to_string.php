<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        // MySQL refuses the type change while the foreign key exists
        $hasForeignKey = collect(Schema::getForeignKeys('orders'))
            ->contains(fn ($key) => $key['columns'] === ['merged_into_table_id']);

        Schema::table('orders', function (Blueprint $table) use ($hasForeignKey) {
            if ($hasForeignKey) {
                $table->dropForeign(['merged_into_table_id']);
            }
            $table->string('merged_into_table_id')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            //
        });
    }
};
