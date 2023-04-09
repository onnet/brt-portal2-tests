import Authorized from './Authorized';
import AuthorizedRoute from './AuthorizedRoute';
import check from './CheckPermissions';
import renderAuthorize from './renderAuthorize';
import Secured from './Secured';

Authorized.Secured = Secured;
Authorized.AuthorizedRoute = AuthorizedRoute;
Authorized.check = check;

const RenderAuthorize = renderAuthorize(Authorized);

export default RenderAuthorize;
