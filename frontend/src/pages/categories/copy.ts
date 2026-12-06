import { defineCopy } from "@/lib/i18n";

export const categoriesCopy = defineCopy({
  ka: {
    eyebrow: "საერთო ლექსიკონი",
    count: (count: number) => `${count} კატეგორია`,
    description: "ერთი ულიმიტო სიღრმის ხე გამოიყენება ხარჯებისა და ვალდებულებების კლასიფიკაციისთვის.",
    tree: "კატეგორიების ხე",
    treeDetail: "გადაარქვით, გადაიტანეთ ან დაარქივეთ ნებისმიერი დონე",
    newCategory: "ახალი კატეგორია",
    newCategoryDetail: "მშობელი არჩევითია",
    parent: "მშობელი",
    root: "ძირეული კატეგორია",
    archive: "არქივში",
    codes: "Excel კოდები",
    codesDetail: "XLDR ლექსიკონიდან",
  },
  en: {
    eyebrow: "Shared dictionary",
    count: (count) => `${count} categories`,
    description: "One unlimited-depth tree classifies expenses and obligations.",
    tree: "Category tree",
    treeDetail: "Rename, move, or archive any level",
    newCategory: "New category",
    newCategoryDetail: "Parent is optional",
    parent: "Parent",
    root: "Root category",
    archive: "Archive",
    codes: "Excel codes",
    codesDetail: "From the XLDR dictionary",
  },
});
