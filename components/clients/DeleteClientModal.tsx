'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { useDocFlowStore } from '@/lib/store';
import { Client } from '@/lib/types';
import { AlertTriangle, Trash2 } from 'lucide-react';

interface DeleteClientModalProps {
  isOpen: boolean;
  client: Client | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export function DeleteClientModal({ isOpen, client, onClose, onSuccess }: DeleteClientModalProps) {
  const { deleteClient } = useDocFlowStore();
  const [isDeleting, setIsDeleting] = useState(false);

  if (!client) return null;

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => {
      deleteClient(client.id);
      setIsDeleting(false);
      onClose();
      if (onSuccess) onSuccess();
    }, 250);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Client Record"
      maxWidth="md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-rose-900">Irreversible Action</p>
            <p className="leading-relaxed">
              Are you sure you want to delete <strong className="text-rose-950">{client.company}</strong> ({client.name})? 
              This will remove all associated document collection records ({client.documentsRequired} total documents tracked) from local state and localStorage.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 text-xs space-y-1 text-slate-600">
          <p><strong className="text-slate-800">Company:</strong> {client.company}</p>
          <p><strong className="text-slate-800">Primary Contact:</strong> {client.name} ({client.email})</p>
          <p><strong className="text-slate-800">Industry:</strong> {client.industry}</p>
          <p><strong className="text-slate-800">Current Collection:</strong> {client.documentsReceived} of {client.documentsRequired} documents</p>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <Button type="button" variant="outline" onClick={onClose} disabled={isDeleting}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={handleDelete} isLoading={isDeleting}>
            <Trash2 className="w-4 h-4" />
            <span>Confirm Deletion</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
