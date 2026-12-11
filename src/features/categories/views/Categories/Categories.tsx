import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { BackLink } from "@/shared/components/BackLink";
import { Button } from "@/shared/components/Button";
import { Notice } from "@/shared/components/Notice";
import {
  CategoryDialog,
  CategoryRow,
  CategorySuggestions,
  DeleteCategoryDialog,
} from "@/features/categories/components";
import { useCategoriesView } from "@/features/categories/hooks";
import "./styles.css";

/** Categories: the list to create, edit and delete, plus ready-made ones to add */
const Categories = () => {
  const { t } = useTranslation("categories");
  const {
    items,
    suggestions,
    isEmpty,
    isLoading,
    isSyncing,
    error,
    dialogCategory,
    dialogOpen,
    openNew,
    openEdit,
    closeDialog,
    deleting,
    isDeleting,
    askDelete,
    cancelDelete,
    confirmDelete,
    addSuggestion,
  } = useCategoriesView();

  return (
    <div className="categories-view">
      <header className="categories-view__header">
        <div className="categories-view__heading">
          <BackLink />
          <h1 className="categories-view__title">{t("title")}</h1>
        </div>
        <Button variant="filled" color="primary" className="categories-view__new" onClick={openNew}>
          <FontAwesomeIcon icon={faPlus} />
          {t("new")}
        </Button>
      </header>
      {error ? (
        <Notice role="alert" tone="error">
          {error.message}
        </Notice>
      ) : null}
      {isEmpty ? <p className="categories-view__empty">{t("empty")}</p> : null}
      {items.length > 0 ? (
        <ul className="categories-view__list" aria-label={t("list.ariaLabel")}>
          {items.map((item) => (
            <CategoryRow
              key={item.category.id}
              item={item}
              onEdit={() => openEdit(item.category)}
              onDelete={() => askDelete(item.category)}
            />
          ))}
        </ul>
      ) : null}
      {isLoading ? null : (
        <CategorySuggestions items={suggestions} disabled={isSyncing} onAdd={addSuggestion} />
      )}
      <CategoryDialog open={dialogOpen} category={dialogCategory} onClose={closeDialog} />
      <DeleteCategoryDialog
        open={deleting !== null}
        categoryName={deleting?.name ?? ""}
        isDeleting={isDeleting}
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default Categories;
