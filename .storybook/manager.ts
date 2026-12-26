import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming'
import { commitNumberControls } from './commitNumberControls'
import { expandSidebarGroups } from './expandSidebarGroups'

commitNumberControls()
expandSidebarGroups()

// Shows "Keel" at the top-left of the Storybook sidebar.
addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Keel',
  }),
})
