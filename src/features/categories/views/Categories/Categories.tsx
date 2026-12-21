import { useTranslation } from "react-i18next";
import { BackLink } from "@/shared/components/BackLink";
import { DataStatus } from "@/shared/components/DataStatus";
import { Fab } from "@/shared/components/Fab";
import { Notice } from "@/shared/components/Notice";
import { RowsSkeleton } from "@/shared/components/RowsSkeleton";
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
    loadError,
    loadErrorId,
    retry,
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
      </header>
      {error ? (
        <Notice role="alert" tone="error">
          {error.message}
        </Notice>
      ) : null}
      {isLoading || loadError ? (
        <DataStatus
          status={isLoading ? "loading" : "error"}
          loadingLabel={t("loading")}
          skeleton={<RowsSkeleton count={3} label={t("loading")} />}
          message={t("loadFailed")}
          onRetry={retry}
          errorId={loadErrorId}
        />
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
      {isLoading || loadError ? null : (
        <CategorySuggestions items={suggestions} disabled={isSyncing} onAdd={addSuggestion} />
      )}
      <Fab label={t("new")} onClick={openNew} />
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
