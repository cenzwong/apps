export type CatalogueSort = 'catalogue' | 'name' | 'updated';

export type SortableApplication = {
  id: string;
  name: string;
  updatedAt?: string;
};

const collator = new Intl.Collator('en-GB', { sensitivity: 'base', numeric: true });

export function sortApplications<T extends SortableApplication>(applications: readonly T[], sort: CatalogueSort): T[] {
  return applications.map((application, index) => ({ application, index })).sort((left, right) => {
    if (sort === 'name') return collator.compare(left.application.name, right.application.name) || left.index - right.index;
    if (sort === 'updated') {
      const leftDate = Date.parse(left.application.updatedAt ?? '');
      const rightDate = Date.parse(right.application.updatedAt ?? '');
      const hasLeftDate = Number.isFinite(leftDate);
      const hasRightDate = Number.isFinite(rightDate);
      if (hasLeftDate !== hasRightDate) return hasLeftDate ? -1 : 1;
      if (hasLeftDate && leftDate !== rightDate) return rightDate - leftDate;
      return collator.compare(left.application.name, right.application.name) || left.index - right.index;
    }
    return left.index - right.index;
  }).map(({ application }) => application);
}
