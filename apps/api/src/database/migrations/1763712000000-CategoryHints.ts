import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Admins now add, edit and remove scrap categories, so the short "what counts" line the landing page shows under
 * each item moves from the app strings into the table. Fills it in for the six launch categories.
 */
export class CategoryHints1763712000000 implements MigrationInterface {
  name = 'CategoryHints1763712000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE categories
        ADD COLUMN hint_bn varchar(120),
        ADD COLUMN hint_en varchar(120);

      UPDATE categories c SET hint_bn = v.hint_bn, hint_en = v.hint_en
        FROM (VALUES
          ('IRON', 'পুরোনো রড, গ্রিল, টিন, ভাঙা আসবাব', 'Old rods, grilles, tin sheets, broken furniture'),
          ('NEWSPAPER', 'পত্রিকা, খাতা, বই, কাগজ', 'Newspapers, exercise books, books, paper'),
          ('PLASTIC', 'বোতল, বালতি, কন্টেইনার', 'Bottles, buckets, containers'),
          ('CARTON', 'বাক্স, প্যাকেটের কার্ডবোর্ড', 'Boxes and packaging cardboard'),
          ('ALUMINIUM', 'হাঁড়ি-পাতিল, ক্যান, জানালার ফ্রেম', 'Pots and pans, cans, window frames'),
          ('ELECTRONICS', 'পুরোনো ফোন, টিভি, ফ্যান; দেখে দাম ঠিক হয়', 'Old phones, TVs, fans; priced on inspection')
        ) AS v(code, hint_bn, hint_en)
       WHERE c.code = v.code;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE categories DROP COLUMN hint_en, DROP COLUMN hint_bn`);
  }
}
