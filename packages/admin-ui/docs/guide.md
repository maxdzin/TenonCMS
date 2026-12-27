# Build admin pages with the UI kit

The UI kit gives your own admin pages and fields the look and behavior of Tenon's admin: buttons, menus, dialogs, tabs, switches. This guide builds a page in a Nuxt project. [React](#react) and [plain JavaScript](#plain-javascript) follow at the end, and [the reference](reference.md) lists every component.

**Experimental.** The kit is built on [UI SDK](https://ui-sdk.dev), which is in beta. Names and props can change between versions.

## What you build

A page **Publishing** in the content menu. It lists the posts, filters them with tabs, and has a menu on each post to rename or delete it.

You need a project with Tenon and a collection `posts` with a `title`, like the blog starter. Install nothing else: `tenoncms` contains the kit, and the admin page already has its styles.

## 1. Register the page

```ts
// tenon.config.ts
import { mountPublishing } from "./cms/admin/publishing.client";

export default defineCms({
  // ...
  admin: {
    pages: {
      publishing: {
        title: "Publishing",
        nav: { icon: "list-checks" },
        load: async ({ cms }) => ({
          posts: await cms.withDrafts().find("posts", {
            limit: 50,
            select: { title: true, publishedAt: true },
            populate: false,
          }),
        }),
        mount: mountPublishing,
      },
    },
  },
});
```

- `load` runs on the server and only reads. The page gets its result as `data`.
- `select` leaves out everything it does not list, also `publishedAt`. Only `id` always comes back.
- `cms` alone sees what the editor picked in the top bar, drafts or published content. `withDrafts()` always sees the drafts too.
- Without a `limit`, `find()` returns every document.
- `icon` is a [Lucide](https://lucide.dev/icons) name.
- The page opens at `/admin/content/publishing`.

## 2. Turn a component into a page

```ts
/// <reference lib="dom" />
// cms/admin/publishing.client.ts
import { renderVue } from "tenoncms/admin/vue";
import Publishing from "./Publishing.vue";

export const mountPublishing = renderVue(Publishing);
```

The name MUST end in `.client.ts`, so the code only runs in the browser. The first line is for `nuxt typecheck`: it also checks this code with the server's types, which know no `document`. One such line covers the whole project.

Restart the dev server when a new file or export does not show up.

## 3. Write the page

```vue
<!-- cms/admin/Publishing.vue -->
<script setup lang="ts">
import { computed, ref } from "vue";
import type { PageContext } from "tenoncms/admin";
import { Tabs, TabsList, TabsTab } from "tenoncms/admin/ui/vue";
import PostMenu from "./PostMenu.vue";

type Post = { id: string; title: string; publishedAt: string | null };

const props = defineProps<PageContext<{ posts: Post[] }>>();

const tab = ref("all");
const shown = computed(() =>
  tab.value === "all" ? props.data.posts : props.data.posts.filter((post) => !post.publishedAt),
);
</script>

<template>
  <div class="publishing">
    <Tabs v-model:value="tab">
      <TabsList aria-label="Posts">
        <TabsTab value="all">All</TabsTab>
        <TabsTab value="drafts">Never published</TabsTab>
      </TabsList>
    </Tabs>

    <p v-if="!shown.length">No posts here.</p>
    <ul>
      <li v-for="post in shown" :key="post.id">
        <a :href="`${tenon.base}/content/collections/posts/${post.id}`">{{ post.title }}</a>
        <PostMenu :id="post.id" :title="post.title" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.publishing {
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
}
li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--border);
}
</style>
```

- The props are the page's context: `data`, `params`, `query` and `tenon`.
- Nothing compares the type in `PageContext<…>` with the result of `load`. Keep them the same.
- Import everything. The admin is not a Nuxt app, so auto-imports, `useFetch()` and `<NuxtLink>` do not work here. Use a plain `<a>`: links below `tenon.base` open without a reload.
- Keep styles `scoped`. Other CSS would change the whole admin.

## 4. Add a menu, a dialog and a question

```vue
<!-- cms/admin/PostMenu.vue -->
<script setup lang="ts">
import { ref } from "vue";
import { createClient } from "tenoncms/client";
import {
  Button,
  DialogClose,
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Modal,
} from "tenoncms/admin/ui/vue";
import { useTenon } from "tenoncms/admin/vue";

const props = defineProps<{ id: string; title: string }>();

const tenon = useTenon();
const client = createClient();
const renaming = ref(false);
const saving = ref(false);
const newTitle = ref("");

function startRename() {
  newTitle.value = props.title;
  renaming.value = true;
}

async function rename() {
  // Enter submits the form too, so a disabled button alone does not stop a second save.
  if (saving.value) return;
  saving.value = true;
  const saved = await run(
    () => client.updateDraft("posts", props.id, { title: newTitle.value }),
    "Draft saved",
  );
  saving.value = false;
  if (saved) renaming.value = false;
}

async function remove() {
  const yes = await tenon.confirm({
    title: `Delete "${props.title}"?`,
    confirmLabel: "Delete",
    destructive: true,
  });
  if (yes) await run(() => client.delete("posts", props.id), "Post deleted");
}

/** Writes, says how it went and loads the page's data again. Returns whether the write worked. */
async function run(write: () => Promise<unknown>, done: string) {
  try {
    await write();
  } catch (error) {
    tenon.toast.error((error as Error).message);
    return false;
  }
  tenon.toast.success(done);
  await tenon.reload();
  return true;
}
</script>

<template>
  <Menu>
    <MenuTrigger
      class="tn-button"
      data-variant="ghost"
      data-size="icon-sm"
      :aria-label="`Actions for ${title}`"
      >⋯</MenuTrigger
    >
    <MenuContent align="end">
      <MenuItem @click="startRename">Rename</MenuItem>
      <MenuSeparator />
      <MenuItem destructive data-agent-confirm="Deletes the post" @click="void remove()"
        >Delete</MenuItem
      >
    </MenuContent>
  </Menu>

  <Modal v-model:open="renaming" title="Rename the post">
    <form :id="`rename-${id}`" @submit.prevent="rename">
      <input v-model="newTitle" class="input" aria-label="Title" required />
    </form>
    <template #footer>
      <DialogClose class="tn-button" data-variant="outline">Cancel</DialogClose>
      <Button type="submit" :form="`rename-${id}`" :disabled="saving" focusable-when-disabled
        >Save</Button
      >
    </template>
  </Modal>
</template>
```

- `useTenon()` works in every component below `renderVue()`. Its `toast` and `confirm` are the admin's own.
- `createClient()` writes as the signed-in editor, so their access rules apply.
- `updateDraft()` and `createDraft()` save a draft, which may miss required fields. `create()` and `update()` publish at once, and `update()` answers 404 for a post that was never published.
- A failed write throws a `CmsError` with a `message`. For invalid data, `error.body.errors` has one message for each field.
- `MenuTrigger` and `DialogClose` have no look of their own. The class `tn-button` gives them one.
- A handler that returns a promise keeps the menu open until it is done. `void` closes the menu at once.
- `data-agent-confirm` marks what an AI agent on the page has to leave to a person.

Open `/admin/content/publishing` and try it, also with the keyboard: Escape closes one layer at a time, and the focus goes back to the button.

## A field of your own

A field works the same way: `defineProps<FieldContext>()` gives it `value`, `onChange`, `field` and `tenon`.

```vue
<!-- cms/admin/StatusField.vue: "yes" or "no" as a switch -->
<script setup lang="ts">
import type { FieldContext } from "tenoncms/admin";
import { Switch, SwitchThumb } from "tenoncms/admin/ui/vue";

defineProps<FieldContext>();
</script>

<template>
  <Switch
    :checked="value === 'yes'"
    :disabled="field.readOnly"
    :aria-label="name"
    @checked-change="(checked) => onChange(checked ? 'yes' : 'no')"
  >
    <SwitchThumb />
  </Switch>
</template>
```

```ts
// cms/admin/status.client.ts
import { renderVue } from "tenoncms/admin/vue";
import StatusField from "./StatusField.vue";

export const mountStatus = renderVue(StatusField);
```

Register it under a name, and use the name as the type:

```ts
// tenon.config.ts
admin: { fields: { status: { mount: mountStatus } } },
```

```ts
// cms/collections/posts.ts
status: { type: "custom:status", label: "Checked" },
```

A custom field stores a string.

## React

Use the framework of your project: Vue in Nuxt, React in TanStack Start or another React project. The kit needs React 19.

```tsx
// src/admin/report.client.tsx
import { useState } from "react";
import type { PageContext } from "tenoncms/admin";
import { renderReact, useTenon } from "tenoncms/admin/react";
import { Button, DialogClose, DialogTrigger, Modal } from "tenoncms/admin/ui/react";

function Report({ data }: PageContext<{ total: number }>) {
  const tenon = useTenon();
  const [open, setOpen] = useState(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      title="Report"
      trigger={<DialogTrigger className="tn-button">Open the report</DialogTrigger>}
      footer={
        <>
          <DialogClose className="tn-button" data-variant="outline">
            Close
          </DialogClose>
          <Button onClick={() => tenon.reload()}>Refresh</Button>
        </>
      }
    >
      <p>{data.total} posts</p>
    </Modal>
  );
}

export const mountReport = renderReact(Report);
```

The components are the same as in Vue. Props are in camel case, and events are callbacks like `onOpenChange` and `onValueChange`. `trigger` and `footer` of `Modal` are props.

In TanStack Start, name the module instead of importing it:

```ts
// tenon.config.ts
import { clientRef } from "tenoncms/admin";

report: { title: "Report", mount: clientRef("./src/admin/report.client.tsx#mountReport") },
```

## Plain JavaScript

A button or link needs only a class. For the rest there are custom elements. Import the ones you use:

```ts
// cms/admin/tools.client.ts
import type { Mount, PageContext } from "tenoncms/admin";
import "tenoncms/admin/ui/web/menu";

export const mountTools: Mount<PageContext> = (el, { tenon }) => {
  el.innerHTML = `
    <tenon-menu>
      <tenon-menu-trigger><button class="tn-button">Actions</button></tenon-menu-trigger>
      <tenon-menu-content side-offset="8">
        <tenon-menu-item value="hello">Say hello</tenon-menu-item>
      </tenon-menu-content>
    </tenon-menu>`;
  el.querySelector("tenon-menu")!.addEventListener("action", (event) =>
    tenon.toast(`Chosen: ${event.detail.value}`),
  );
  return () => el.replaceChildren();
};
```

## Let your coding agent do it

The package has this guide and the reference in one file for agents. Add this line to the `AGENTS.md` or `CLAUDE.md` of your project:

```md
Before you build or change a page or field in the Tenon admin, read node_modules/tenoncms/dist/admin/ui/llms.txt.
```
