import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ContentList, type ContentListActions } from './ContentList';

const actions: ContentListActions = {
  move: vi.fn(),
  setPublished: vi.fn(),
  remove: vi.fn(),
};

const items = [
  { id: 'a', title: 'Premier', subtitle: 'Aperçu A', published: true },
  { id: 'b', title: 'Second', published: false },
];

function renderList(list = items) {
  render(
    <ContentList
      items={list}
      basePath="/admin/content/faq"
      actions={actions}
      newLabel="Ajouter"
      emptyLabel="Rien ici."
      itemLabel="la question"
    />,
  );
}

describe('ContentList', () => {
  it('links to creation and to each item, with publication badges', () => {
    renderList();

    expect(screen.getByRole('link', { name: 'Ajouter' })).toHaveAttribute(
      'href',
      '/admin/content/faq/new',
    );
    expect(screen.getByRole('link', { name: 'Premier' })).toHaveAttribute(
      'href',
      '/admin/content/faq/a',
    );
    expect(screen.getByText('Publié')).toBeInTheDocument();
    expect(screen.getByText('Brouillon')).toBeInTheDocument();
    expect(screen.getByText('Aperçu A')).toBeInTheDocument();
  });

  it('disables moving the first item up and the last item down', () => {
    renderList();

    expect(
      screen.getByRole('button', { name: 'Monter la question « Premier »' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Descendre la question « Second »' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Descendre la question « Premier »' }),
    ).toBeEnabled();
  });

  it('offers to publish drafts and unpublish published items', () => {
    renderList();

    expect(
      screen.getByRole('button', { name: 'Dépublier' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Publier' })).toBeInTheDocument();
  });

  it('shows an empty state', () => {
    renderList([]);

    expect(screen.getByText('Rien ici.')).toBeInTheDocument();
  });

  it('hides the publish badge and button when items have no published state', () => {
    render(
      <ContentList
        items={[{ id: 'a', title: 'Bloc' }]}
        basePath="/admin/content/pages/a-propos"
        actions={{ move: vi.fn(), remove: vi.fn() }}
        newLabel="Ajouter un bloc"
        emptyLabel="Rien ici."
        itemLabel="le bloc"
      />,
    );

    expect(screen.queryByText('Publié')).not.toBeInTheDocument();
    expect(screen.queryByText('Brouillon')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Publier' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Dépublier' }),
    ).not.toBeInTheDocument();
  });
});
