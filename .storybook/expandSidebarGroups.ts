/**
 * Opens every folder in the sidebar (like Components/Forms) when Storybook loads, so all the components are in view
 * without clicking. The components themselves stay closed, so their stories don't make the list long.
 *
 * Storybook has no setting for this: on load it opens only the top-level sections and the path to the current
 * story. Its own "Expand all" (⌘⇧↓) opens every component too. So this clicks each closed folder's toggle once, the
 * first time it appears on this page load; a folder you close afterwards stays closed until you reload.
 *
 * Imported by manager.ts.
 */
const TREE = '#storybook-explorer-tree'
const GROUP = '[data-nodetype="group"][data-item-id]'

export function expandSidebarGroups() {
  const opened = new Set<string>()

  const openNew = () => {
    for (const group of document.querySelectorAll<HTMLElement>(`${TREE} ${GROUP}`)) {
      const id = group.getAttribute('data-item-id')
      if (!id || opened.has(id)) continue
      opened.add(id)
      const toggle = group.matches('[aria-expanded]') ? group : group.querySelector<HTMLElement>('[aria-expanded]')
      if (toggle?.getAttribute('aria-expanded') === 'false') toggle.click()
    }
  }

  // The sidebar renders after the manager loads, and again when stories are added, so watch for its folders.
  new MutationObserver(openNew).observe(document.body, { childList: true, subtree: true })
  openNew()
}
