"use client";

import { useActionState, useCallback, useEffect, useState, type ReactNode } from "react";
import { FiPlus } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { FormAlerts } from "@/components/ui/form-alerts";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import {
  addNoteAction,
  createCustomerAction,
  createDealAction,
  createTaskAction,
} from "@/lib/actions/crm";
import { CUSTOMER_STATUS, DEAL_STAGES, TASK_PRIORITY } from "@/lib/constants";
import type { FormState } from "@/types";

const today = () => new Date().toISOString().slice(0, 10);

function ModalButton({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <FiPlus aria-hidden className="size-4" /> {label}
      </Button>
      <Modal open={open} onClose={close} title={title}>
        {children(close)}
      </Modal>
    </>
  );
}

/** Closes the modal as soon as the action reports success. */
function useCloseOnSuccess(state: FormState, close: () => void) {
  useEffect(() => {
    if (state?.success) close();
  }, [state, close]);
}

type Option = { id: string; name: string };

// ---- Customer
function CustomerForm({ close }: { close: () => void }) {
  const [state, action, pending] = useActionState(createCustomerAction, undefined);
  useCloseOnSuccess(state, close);
  const e = state?.fieldErrors;
  const v = state?.values;

  return (
    <form action={action} noValidate className="space-y-4">
      <FormAlerts state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" name="name" defaultValue={v?.name} error={e?.name} />
        <Input label="Company" name="company" defaultValue={v?.company} error={e?.company} />
        <Input label="Email" name="email" type="email" defaultValue={v?.email} error={e?.email} />
        <Input label="Phone" name="phone" defaultValue={v?.phone} error={e?.phone} />
        <Input label="Industry (optional)" name="industry" defaultValue={v?.industry} />
        <Input label="Location (optional)" name="location" defaultValue={v?.location} />
      </div>
      <Select label="Status" name="status" defaultValue={v?.status ?? "lead"}>
        {Object.entries(CUSTOMER_STATUS).map(([id, s]) => (
          <option key={id} value={id}>
            {s.label}
          </option>
        ))}
      </Select>
      <Button type="submit" className="w-full" loading={pending}>
        Add customer
      </Button>
    </form>
  );
}

export function AddCustomerButton() {
  return (
    <ModalButton label="Add customer" title="Add a customer">
      {(close) => <CustomerForm close={close} />}
    </ModalButton>
  );
}

// ---- Deal
function DealForm({ close, customers }: { close: () => void; customers: Option[] }) {
  const [state, action, pending] = useActionState(createDealAction, undefined);
  useCloseOnSuccess(state, close);
  const e = state?.fieldErrors;
  const v = state?.values;

  return (
    <form action={action} noValidate className="space-y-4">
      <FormAlerts state={state} />
      <Input label="Deal title" name="title" defaultValue={v?.title} error={e?.title} />
      <Select label="Customer" name="customerId" defaultValue={v?.customerId ?? ""} error={e?.customerId}>
        <option value="">Choose a customer</option>
        {customers.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </Select>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Value (USD)" name="value" type="number" min="0" defaultValue={v?.value} error={e?.value} />
        <Input
          label="Expected close date"
          name="closingDate"
          type="date"
          defaultValue={v?.closingDate ?? today()}
          error={e?.closingDate}
        />
      </div>
      <Select label="Stage" name="stage" defaultValue={v?.stage ?? "lead"}>
        {DEAL_STAGES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </Select>
      <Button type="submit" className="w-full" loading={pending}>
        Add deal
      </Button>
    </form>
  );
}

export function AddDealButton({ customers }: { customers: Option[] }) {
  return (
    <ModalButton label="Add deal" title="Add a deal">
      {(close) => <DealForm close={close} customers={customers} />}
    </ModalButton>
  );
}

// ---- Task
function TaskForm({
  close,
  customers,
  assignees,
}: {
  close: () => void;
  customers: Option[];
  assignees?: Option[];
}) {
  const [state, action, pending] = useActionState(createTaskAction, undefined);
  useCloseOnSuccess(state, close);
  const e = state?.fieldErrors;
  const v = state?.values;

  return (
    <form action={action} noValidate className="space-y-4">
      <FormAlerts state={state} />
      <Input label="Task" name="title" defaultValue={v?.title} error={e?.title} />
      <Select label="Customer (optional)" name="customerId" defaultValue={v?.customerId ?? ""}>
        <option value="">No customer</option>
        {customers.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </Select>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Priority" name="priority" defaultValue={v?.priority ?? "medium"}>
          {Object.entries(TASK_PRIORITY).map(([id, p]) => (
            <option key={id} value={id}>
              {p.label}
            </option>
          ))}
        </Select>
        <Input label="Due date" name="dueDate" type="date" defaultValue={v?.dueDate ?? today()} error={e?.dueDate} />
      </div>
      {assignees && (
        <Select label="Assign to" name="ownerId" defaultValue={v?.ownerId ?? ""}>
          <option value="">Me</option>
          {assignees.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </Select>
      )}
      <Button type="submit" className="w-full" loading={pending}>
        Add task
      </Button>
    </form>
  );
}

export function AddTaskButton({ customers, assignees }: { customers: Option[]; assignees?: Option[] }) {
  return (
    <ModalButton label="Add task" title="Add a task">
      {(close) => <TaskForm close={close} customers={customers} assignees={assignees} />}
    </ModalButton>
  );
}

// ---- Note (inline form on the customer page)
export function NoteForm({ customerId }: { customerId: string }) {
  const [state, action, pending] = useActionState(addNoteAction.bind(null, customerId), undefined);
  return (
    <form action={action} noValidate className="mb-4 space-y-2">
      <FormAlerts state={state} />
      <label htmlFor="note-body" className="sr-only">
        Add a note
      </label>
      <textarea
        id="note-body"
        name="body"
        rows={2}
        placeholder="Add a note about this customer"
        className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-muted/60 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
      />
      {state?.fieldErrors?.body && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.fieldErrors.body}
        </p>
      )}
      <Button type="submit" size="sm" loading={pending}>
        Add note
      </Button>
    </form>
  );
}
