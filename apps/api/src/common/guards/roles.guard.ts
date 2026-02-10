import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable
} from "@nestjs/common";
import {Reflector} from "@nestjs/core";
import {ROLES_KEY} from "../decorators/roles.decorator";
import {Role, User} from "@prisma/client";


@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) {
    }

    canActivate(ctx: ExecutionContext): boolean  {
        const requiresRoles = this.reflector.getAllAndOverride<Role[]>(
            ROLES_KEY,
                [ctx.getHandler(), ctx.getClass]
        );

        if (!requiresRoles || requiresRoles.length == 0) return true;

        const request = ctx.switchToHttp().getRequest();
        const user = request.user as User;

        if (!user || !requiresRoles.includes(user.role)) {
            throw  new ForbiddenException("Insufficient permissions");
        }

        return true;
    }
}