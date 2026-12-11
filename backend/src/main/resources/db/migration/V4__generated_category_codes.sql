-- Category codes are generated from each category's position among its
-- siblings (two digits per level), so the workbook's stored codes go, and
-- every parent's children get positions 0, 1, 2... in their current order.
DROP TABLE category_code;

UPDATE category c
SET sort_order = ranked.position
FROM (SELECT id, ROW_NUMBER() OVER (PARTITION BY parent_id ORDER BY sort_order, created_at, id) - 1 AS position
      FROM category) ranked
WHERE c.id = ranked.id;
