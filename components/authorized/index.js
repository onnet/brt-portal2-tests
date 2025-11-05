import Authorized from './authorized';
import AuthorizedRoute from './authorized-route';
import check from './check-permissions';
import renderAuthorize from './render-authorize';
import Secured from './secured';

Authorized.Secured = Secured;
Authorized.AuthorizedRoute = AuthorizedRoute;
Authorized.check = check;

const RenderAuthorize = renderAuthorize(Authorized);

export default RenderAuthorize;
