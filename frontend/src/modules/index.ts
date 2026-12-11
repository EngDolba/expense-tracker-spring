import { isWithin, type AppModule } from "@/app-module";
import { financeModule } from "@/modules/finance/module";
import { fitnessModule } from "@/modules/fitness/module";

/** Every module, in launcher order. Adding a module means adding it here and nowhere else. */
export const modules: AppModule[] = [financeModule, fitnessModule];

/** The module a path belongs to. None on the launcher, the login page and unknown paths. */
export function moduleForPath(pathname: string) {
  return modules.find((module) => isWithin(pathname, module.basePath));
}
