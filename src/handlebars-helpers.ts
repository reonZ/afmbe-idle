import { DataField } from "@7h3laughingman/foundry-types/client/data/fields.mjs";
import { FormInputConfig } from "@7h3laughingman/foundry-types/common/data/_module.mjs";
import { HelperDelegate, HelperOptions } from "handlebars";
import * as R from "remeda";

function templateLocalize(...args: Parameters<HelperDelegate>): string {
    if (args.length < 2) return "";

    const options = args.at(-1) as HelperOptions;
    const path = R.map(args.slice(0, -1), (str) => {
        return str instanceof Handlebars.SafeString ? str.toString() : str;
    });

    return _loc(R.join(path, "."), options.hash);
}

function formInput(field: DataField, options: HelperOptions): Handlebars.SafeString | undefined {
    if (!field) {
        console.error("Non-existent data field provided to {{formInput}} handlebars helper.");
        return;
    }

    const configs = R.isObjectType(options.hash.inputConfig)
        ? {
              ...options.hash.inputConfig,
              ...R.omit(options.hash, ["inputConfig"]),
          }
        : options.hash;

    configs.localize ??= true;
    configs.placeholder ??= configs.value;

    if (configs.label && !configs.id) {
        configs.id = foundry.utils.randomID();
    }

    if (configs.id && configs.rootId) {
        configs.id = `${configs.rootId}-${configs.id}`;
    }

    try {
        const input = field.toInput(configs as FormInputConfig) as HTMLInputElement;

        if (input.name && configs.rootName) {
            input.name = `${configs.rootName}.${input.name}`;
        }

        if (configs.label) {
            const label = document.createElement("label");
            const text = R.isString(configs.label) ? configs.label : field.label;

            label.innerText = _loc(text);
            label.setAttribute("for", configs.id);

            return new Handlebars.SafeString(label.outerHTML + input.outerHTML);
        }

        return new Handlebars.SafeString(input.outerHTML);
    } catch (error) {
        console.error(error);
    }
}

export default {
    formInput,
    localize: templateLocalize,
};
