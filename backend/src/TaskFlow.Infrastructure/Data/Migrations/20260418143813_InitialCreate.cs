using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace TaskFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "categories",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Color = table.Column<string>(type: "character varying(7)", maxLength: 7, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_categories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "tasks",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Title = table.Column<string>(type: "character varying(140)", maxLength: 140, nullable: false),
                    Description = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Priority = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    CategoryId = table.Column<Guid>(type: "uuid", nullable: false),
                    DueDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    IsCompleted = table.Column<bool>(type: "boolean", nullable: false),
                    CompletedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tasks", x => x.Id);
                    table.ForeignKey(
                        name: "FK_tasks_categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "categories",
                columns: new[] { "Id", "Color", "CreatedAt", "Name" },
                values: new object[,]
                {
                    { new Guid("1bb8e2dd-c21f-47f4-8429-54d085ce5305"), "#F59E0B", new DateTime(2026, 4, 18, 9, 0, 0, 0, DateTimeKind.Utc), "Finance" },
                    { new Guid("6ad90613-c2e3-4d28-8bf3-915e68d4de03"), "#10B981", new DateTime(2026, 4, 18, 9, 0, 0, 0, DateTimeKind.Utc), "Personal" },
                    { new Guid("6f2bb7e6-2bd2-49dc-8e9d-289a8a467501"), "#3B82F6", new DateTime(2026, 4, 18, 9, 0, 0, 0, DateTimeKind.Utc), "Work" },
                    { new Guid("89c51478-57d1-4e54-8740-4cbb840ca104"), "#EF4444", new DateTime(2026, 4, 18, 9, 0, 0, 0, DateTimeKind.Utc), "Health" },
                    { new Guid("a43c35ee-8898-44a3-8f0e-80de5a9ef502"), "#8B5CF6", new DateTime(2026, 4, 18, 9, 0, 0, 0, DateTimeKind.Utc), "Study" },
                    { new Guid("f7bb8127-e893-4670-8528-2a093b4f6d06"), "#64748B", new DateTime(2026, 4, 18, 9, 0, 0, 0, DateTimeKind.Utc), "Other" }
                });

            migrationBuilder.InsertData(
                table: "tasks",
                columns: new[] { "Id", "CategoryId", "CompletedAt", "CreatedAt", "Description", "DueDate", "IsCompleted", "Priority", "Status", "Title", "UpdatedAt" },
                values: new object[,]
                {
                    { new Guid("23b04b07-4c04-43a5-b86a-dc8ff31b3d04"), new Guid("1bb8e2dd-c21f-47f4-8429-54d085ce5305"), new DateTime(2026, 4, 17, 9, 0, 0, 0, DateTimeKind.Utc), new DateTime(2026, 4, 13, 9, 0, 0, 0, DateTimeKind.Utc), "Use online banking before the penalty date.", new DateTime(2026, 4, 17, 9, 0, 0, 0, DateTimeKind.Utc), true, "High", "Completed", "Pay electricity bill", new DateTime(2026, 4, 17, 9, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("44c5b279-c0a4-4d1a-b2a4-c121ed438a05"), new Guid("6ad90613-c2e3-4d28-8bf3-915e68d4de03"), null, new DateTime(2026, 4, 14, 9, 0, 0, 0, DateTimeKind.Utc), "Archive loose notes and sort the physical workspace.", new DateTime(2026, 4, 16, 9, 0, 0, 0, DateTimeKind.Utc), false, "Low", "Pending", "Clean up desk and inbox", new DateTime(2026, 4, 15, 9, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("46e31513-5622-4dd6-a960-a01e88b42102"), new Guid("a43c35ee-8898-44a3-8f0e-80de5a9ef502"), null, new DateTime(2026, 4, 15, 9, 0, 0, 0, DateTimeKind.Utc), "Summarize migrations, indexing, and repository patterns.", new DateTime(2026, 4, 20, 9, 0, 0, 0, DateTimeKind.Utc), false, "Medium", "Pending", "Finish EF Core revision notes", new DateTime(2026, 4, 16, 9, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("d0336bf8-d1c1-445b-97bf-6a77cdd18203"), new Guid("89c51478-57d1-4e54-8740-4cbb840ca104"), null, new DateTime(2026, 4, 17, 9, 0, 0, 0, DateTimeKind.Utc), "Confirm available appointment slots for next month.", new DateTime(2026, 4, 23, 9, 0, 0, 0, DateTimeKind.Utc), false, "Medium", "Pending", "Book annual health checkup", new DateTime(2026, 4, 17, 9, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("ece4eb75-f64d-4b17-a18e-7cf195f18101"), new Guid("6f2bb7e6-2bd2-49dc-8e9d-289a8a467501"), null, new DateTime(2026, 4, 16, 9, 0, 0, 0, DateTimeKind.Utc), "Review backlog and define the top three goals for the next sprint.", new DateTime(2026, 4, 18, 17, 0, 0, 0, DateTimeKind.Utc), false, "High", "InProgress", "Plan next sprint priorities", new DateTime(2026, 4, 17, 9, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.CreateIndex(
                name: "IX_categories_Name",
                table: "categories",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_tasks_CategoryId",
                table: "tasks",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_tasks_DueDate",
                table: "tasks",
                column: "DueDate");

            migrationBuilder.CreateIndex(
                name: "IX_tasks_Priority",
                table: "tasks",
                column: "Priority");

            migrationBuilder.CreateIndex(
                name: "IX_tasks_Status",
                table: "tasks",
                column: "Status");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "tasks");

            migrationBuilder.DropTable(
                name: "categories");
        }
    }
}
