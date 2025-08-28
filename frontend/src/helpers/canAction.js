import { AbilityBuilder, Ability } from '@casl/ability';
import store from 'stores/store';
import { USER_ROLE, DRAWER_MENU_LABEL } from 'configs';
import { getUser } from 'services/localStorage';

function defineAbilitiesFor(type) {
  const { can, cannot, build } = new AbilityBuilder(Ability);

  switch (type) {
    case USER_ROLE.ADMINISTRATOR:
      can(['create', 'update', 'view', 'delete'], 'all');
      break;
    case USER_ROLE.OPERATOR:
      // menu
      can('view', DRAWER_MENU_LABEL.RULE);
      can('view', DRAWER_MENU_LABEL.RULE_LIST);
      can('view', DRAWER_MENU_LABEL.BB);
      can('view', DRAWER_MENU_LABEL.BB_LIST);

      // action
      break;
    case USER_ROLE.USER:
      cannot(['create', 'update', 'view', 'delete'], 'all');
      break;
  }
  return build();
}

const canAction = (action, resource) => {
  const role = store.getState().auth.role || '';
  if (!role) return false;

  const abilities = defineAbilitiesFor(role);
  return abilities.can(action, resource);
};

export const hasChangeRole = (userName = undefined) => {
  const myAccount = JSON.parse(getUser());
  return userName !== myAccount.username || myAccount.roleUser !== USER_ROLE.ADMINISTRATOR;
};

export default canAction;
