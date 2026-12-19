<script lang="ts">
  import Alert from '../src/Alert.svelte';
  import Badge from '../src/Badge.svelte';
  import type { Series } from '../src/chart.ts';
  import DataTable from '../src/DataTable.svelte';
  import DateRange from '../src/DateRange.svelte';
  import Field from '../src/Field.svelte';
  import Icon from '../src/Icon.svelte';
  import LineChart from '../src/LineChart.svelte';
  import Menu from '../src/Menu.svelte';
  import Modal from '../src/Modal.svelte';
  import MultiSelect from '../src/MultiSelect.svelte';
  import { toInstants, type Period } from '../src/range.ts';
  import RemoteMultiSelect from '../src/RemoteMultiSelect.svelte';
  import RemoteSelect from '../src/RemoteSelect.svelte';
  import type { Choice, ChoiceSearch } from '../src/SearchList.svelte';
  import Section from '../src/Section.svelte';
  import SimpleTable from '../src/SimpleTable.svelte';
  import Spinner from '../src/Spinner.svelte';
  import Status from '../src/Status.svelte';
  import type { Column } from '../src/table.ts';
  import Tabs from '../src/Tabs.svelte';

  interface Server { name: string; up: boolean; load: number; note: string }
  const servers: Server[] = Array.from({ length: 240 }, (_, i) => ({ name: `server-${i + 1}`, up: i % 7 !== 3, load: (i * 37) % 100, note: i % 5 ? '' : 'Moved to the new data center last month' }));
  const columns: Column<Server>[] = [
    { id: 'name', header: 'Name', text: (s) => s.name, rowHeader: true },
    { id: 'state', header: 'State', text: (s) => (s.up ? 'Up' : 'Down'), cell: state, enumerated: true },
    { id: 'load', header: 'Load', text: (s) => `${s.load} %`, sort: (s) => s.load },
    { id: 'note', header: 'Note', text: (s) => s.note, width: 260 },
  ];

  let dark = $state(false);
  let density = $state('compact');
  $effect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.density = density;
  });

  let tab = $state('controls');
  let dialog = $state(false);
  let message = $state('');
  let text = $state('');
  let selected = $state<string[]>([]);
  let several = $state<string[]>(['b']);
  let one = $state<Choice | null>(null);
  let many = $state<Choice[]>([]);
  // stands for a request to the server
  const search: ChoiceSearch = async (q, limit) => {
    await new Promise((r) => setTimeout(r, 300));
    return servers.filter((s) => s.name.includes(q)).slice(0, limit).map((s) => ({ value: s.name, label: s.name }));
  };

  let period = $state<Period>({ type: 'relative', amount: 3, unit: 'hour' });
  const domain = $derived(toInstants(period));
  const series = $derived<Series[]>(['CPU', 'Memory', 'Disk'].map((name, n) => ({
    name,
    format: (v) => `${v.toFixed(1)} %`,
    points: Array.from({ length: 120 }, (_, i) => ({ x: domain[0] + ((domain[1] - domain[0]) * i) / 119, y: 30 + n * 20 + 10 * Math.sin(i / (6 + n * 3)) })),
  })));
</script>

{#snippet state(s: Server)}<Status tone={s.up ? 'ok' : 'bad'}>{s.up ? 'Up' : 'Down'}</Status>{/snippet}

<main>
  <div class="row spread">
    <h1>tamacat-svelte-ui</h1>
    <div class="row">
      <label class="check"><input type="checkbox" bind:checked={dark} />Dark</label>
      <select bind:value={density} aria-label="Density"><option>standard</option><option>compact</option><option>dense</option></select>
    </div>
  </div>
  <Tabs active={tab} onchange={(id) => (tab = id)} tabs={[{ id: 'controls', label: 'Controls' }, { id: 'table', label: 'Table' }, { id: 'chart', label: 'Chart' }, { id: 'off', label: 'Disabled', disabled: true }]} />

  {#if tab === 'controls'}
    {#if message}<Alert tone="ok" onclose={() => (message = '')}>{message}</Alert>{/if}
    <Alert tone="warn">A warning that stays.</Alert>
    <Section title="Buttons and states">
      <div class="row">
        <button type="button" class="primary" onclick={() => (dialog = true)}>Open a dialog</button>
        <button type="button">Normal</button>
        <button type="button" class="danger">Danger</button>
        <button type="button" class="ghost">Ghost</button>
        <button type="button" class="icon" aria-label="Refresh"><Icon name="refresh" /></button>
        <Menu items={[{ id: 'edit', text: 'Edit' }, { id: 'copy', text: 'Copy', disabled: true }, { id: 'delete', text: 'Delete', separated: true }]} onselect={(id) => (message = `Chosen: ${id}`)}>
          {#snippet trigger()}Actions<Icon name="down" />{/snippet}
        </Menu>
        <Spinner />
      </div>
      <div class="row">
        <Status tone="ok">OK</Status><Status tone="warn">Warning</Status><Status tone="bad">Failed</Status><Status tone="info">Info</Status><Status tone="off">Off</Status>
        <Badge>muted</Badge><Badge tone="accent">accent</Badge><Badge tone="bad">bad</Badge>
      </div>
    </Section>
    <Section title="Fields" help="Short lists are offered at once, long ones are searched.">
      <div class="grid-2">
        <Field label="Text" help="Shown below the field" error={text === 'x' ? 'Not x' : undefined}><input type="text" bind:value={text} /></Field>
        <Field group label="Several of a few">
          <MultiSelect label="Several of a few" placeholder="Choose" values={several} onchange={(v) => (several = v)} options={[{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta', description: 'second' }, { value: 'c', label: 'Gamma' }]} />
        </Field>
        <Field group label="One of many"><RemoteSelect label="One of many" placeholder="Choose a server" clearable {search} value={one} onchange={(v) => (one = v)} /></Field>
        <Field group label="Several of many"><RemoteMultiSelect label="Several of many" placeholder="Choose servers" {search} values={many} onchange={(v) => (many = v)} /></Field>
      </div>
    </Section>
    <Section title="Short table" count={3}>
      <SimpleTable rows={servers.slice(0, 3)} {columns}>{#snippet empty()}None{/snippet}</SimpleTable>
    </Section>
  {:else if tab === 'table'}
    <DataTable tableId="servers" rows={servers} {columns} key={(s) => s.name} empty="No servers" defaultSort={{ column: 'name', descending: false }} {selected} onselect={(v) => (selected = v)}>
      {#snippet toolbar()}<div class="row"><span class="muted">{selected.length} selected</span></div>{/snippet}
    </DataTable>
  {:else}
    <div><DateRange label="Period" locale="en" value={period} onchange={(p) => (period = p)} validate={(p) => (toInstants(p)[0] < toInstants(p)[1] ? null : 'The end must be after the start.')}
      relative={[{ type: 'relative', amount: 1, unit: 'hour' }, { type: 'relative', amount: 3, unit: 'hour' }, { type: 'relative', amount: 7, unit: 'day' }]} /></div>
    <Section title="Lines">
      <LineChart label="Usage" empty="No data" locale="en" {series} {domain} formatY={(v) => `${v} %`} onselect={(from, to) => (period = { type: 'absolute', from: new Date(from).toISOString(), to: new Date(to).toISOString() })} />
    </Section>
  {/if}
</main>
{#if dialog}
  <Modal title="Rename" onclose={() => (dialog = false)} onconfirm={() => { dialog = false; message = 'Saved.'; }}>
    <Field label="Name"><input type="text" value="server-1" /></Field>
  </Modal>
{/if}

<style>
  main {
    display: flex;
    flex-direction: column;
    gap: 12px;
    height: 100%;
    max-width: 1100px;
    margin: 0 auto;
    padding: 16px;
    overflow: auto;
  }
</style>
