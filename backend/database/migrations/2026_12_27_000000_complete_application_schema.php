<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Adds the tables and columns the application uses that earlier migrations left out.
 * Only missing pieces are added, so it is safe on a fresh database and on one that was
 * already extended by hand. Existing rows are kept.
 */
return new class extends Migration
{
    public function up(): void
    {
        $this->addMissing('users', [
            'role_id' => fn (Blueprint $t) => $t->unsignedBigInteger('role_id')->nullable()->index(),
        ]);
        $this->addMissing('roles', [
            'role_name' => fn (Blueprint $t) => $t->string('role_name', 100)->nullable()->unique(),
        ]);
        $this->addMissing('permissions', [
            'permission_name' => fn (Blueprint $t) => $t->string('permission_name')->nullable(),
            'slug' => fn (Blueprint $t) => $t->string('slug')->nullable()->unique(),
            'module' => fn (Blueprint $t) => $t->string('module')->nullable(),
        ]);
        $this->addMissing('user_permissions', [
            'user_id' => fn (Blueprint $t) => $t->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete(),
            'permission_id' => fn (Blueprint $t) => $t->foreignId('permission_id')->nullable()->constrained()->cascadeOnDelete(),
        ]);

        // The models use the singular name; the earlier migration created "role_permissions".
        if (!Schema::hasTable('role_permission')) {
            Schema::create('role_permission', function (Blueprint $t) {
                $t->id();
                $t->foreignId('role_id')->constrained()->cascadeOnDelete();
                $t->foreignId('permission_id')->constrained()->cascadeOnDelete();
                $t->timestamps();
            });
        }

        $this->addMissing('restaurant_tables', [
            'floor_id' => fn (Blueprint $t) => $t->foreignId('floor_id')->nullable()->constrained()->nullOnDelete(),
        ]);
        // The app also uses "dirty", which the original enum does not allow.
        Schema::table('restaurant_tables', function (Blueprint $t) {
            $t->string('status')->default('available')->change();
        });

        $this->addMissing('orders', [
            'kitchen_status' => fn (Blueprint $t) => $t->string('kitchen_status')->nullable(),
            'kitchen_started_at' => fn (Blueprint $t) => $t->timestamp('kitchen_started_at')->nullable(),
            'kitchen_ready_at' => fn (Blueprint $t) => $t->timestamp('kitchen_ready_at')->nullable(),
            'payment_method' => fn (Blueprint $t) => $t->string('payment_method')->nullable(),
        ]);

        $this->addMissing('suppliers', [
            'name' => fn (Blueprint $t) => $t->string('name')->nullable(),
            'contact_person' => fn (Blueprint $t) => $t->string('contact_person')->nullable(),
            'phone' => fn (Blueprint $t) => $t->string('phone')->nullable(),
            'email' => fn (Blueprint $t) => $t->string('email')->nullable(),
            'address' => fn (Blueprint $t) => $t->text('address')->nullable(),
            'status' => fn (Blueprint $t) => $t->string('status')->default('active'),
        ]);
        $this->addMissing('stocks', [
            'name' => fn (Blueprint $t) => $t->string('name')->nullable(),
            'category_id' => fn (Blueprint $t) => $t->unsignedBigInteger('category_id')->nullable()->index(),
            'supplier_id' => fn (Blueprint $t) => $t->unsignedBigInteger('supplier_id')->nullable()->index(),
            'opening_quantity' => fn (Blueprint $t) => $t->decimal('opening_quantity', 12, 2)->default(0),
            'issued_quantity' => fn (Blueprint $t) => $t->decimal('issued_quantity', 12, 2)->default(0),
            'current_balance' => fn (Blueprint $t) => $t->decimal('current_balance', 12, 2)->default(0),
            'unit' => fn (Blueprint $t) => $t->string('unit')->nullable(),
            'min_stock_level' => fn (Blueprint $t) => $t->decimal('min_stock_level', 12, 2)->default(0),
            'price_per_unit' => fn (Blueprint $t) => $t->decimal('price_per_unit', 12, 2)->nullable(),
            'total_price' => fn (Blueprint $t) => $t->decimal('total_price', 14, 2)->default(0),
            'expiry_date' => fn (Blueprint $t) => $t->date('expiry_date')->nullable(),
            'status' => fn (Blueprint $t) => $t->string('status')->default('in_stock'),
        ]);
        $this->addMissing('issued_stocks', [
            'stock_id' => fn (Blueprint $t) => $t->foreignId('stock_id')->nullable()->constrained()->cascadeOnDelete(),
            'issued_qty' => fn (Blueprint $t) => $t->decimal('issued_qty', 12, 2)->default(0),
            'unit' => fn (Blueprint $t) => $t->string('unit')->nullable(),
            'notes' => fn (Blueprint $t) => $t->text('notes')->nullable(),
            'issued_at' => fn (Blueprint $t) => $t->timestamp('issued_at')->nullable(),
        ]);
        $this->addMissing('ingredients', [
            'name' => fn (Blueprint $t) => $t->string('name')->nullable(),
            'category' => fn (Blueprint $t) => $t->string('category')->nullable(),
            'unit' => fn (Blueprint $t) => $t->string('unit')->nullable(),
            'current_stock' => fn (Blueprint $t) => $t->decimal('current_stock', 12, 2)->default(0),
            'min_stock_level' => fn (Blueprint $t) => $t->integer('min_stock_level')->default(0),
        ]);
        $this->addMissing('stock_transactions', [
            'ingredient_id' => fn (Blueprint $t) => $t->foreignId('ingredient_id')->nullable()->constrained()->cascadeOnDelete(),
            'type' => fn (Blueprint $t) => $t->string('type')->nullable(),
            'quantity' => fn (Blueprint $t) => $t->decimal('quantity', 12, 2)->default(0),
            'reason' => fn (Blueprint $t) => $t->string('reason')->nullable(),
        ]);

        if (!Schema::hasTable('staff')) {
            Schema::create('staff', function (Blueprint $t) {
                $t->id();
                $t->foreignId('role_id')->nullable()->constrained('staff_roles');
                $t->string('full_name');
                $t->string('email')->unique();
                $t->string('phone_number');
                $t->string('cnic_number')->nullable();
                $t->text('address')->nullable();
                $t->string('profile_image')->nullable();
                $t->string('cnic_front_image')->nullable();
                $t->string('cnic_back_image')->nullable();
                $t->string('status')->default('active');
                $t->date('joining_date')->nullable();
                $t->string('emergency_contact')->nullable();
                $t->decimal('salary', 12, 2)->default(0);
                $t->timestamps();
            });
        }
    }

    public function down(): void
    {
        // Left empty on purpose: some of these columns may have existed before this migration.
    }

    private function addMissing(string $table, array $columns): void
    {
        foreach ($columns as $name => $add) {
            if (!Schema::hasColumn($table, $name)) {
                Schema::table($table, fn (Blueprint $t) => $add($t));
            }
        }
    }
};
