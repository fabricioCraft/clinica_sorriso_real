'use client';

import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';

export function LeadTable({ leads }: { leads: any[] }) {
  const [query, setQuery] = useState('');

  const filtered = leads.filter(
    (l) =>
      (l.nome ?? '').toLowerCase().includes(query.toLowerCase()) ||
      (l.numero ?? '').includes(query)
  );

  return (
    <div className="space-y-4">
      <Input
        placeholder="Buscar por nome ou telefone"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="rounded border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Origem</TableHead>
              <TableHead>Etapa</TableHead>
              <TableHead>Último contato</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((l) => (
              <TableRow key={l.id}>
                <TableCell>{l.nome ?? 'Não informado'}</TableCell>
                <TableCell>{l.numero}</TableCell>
                <TableCell>{l.origem ?? 'Não informado'}</TableCell>
                <TableCell>{l.etapa ?? 'Não informado'}</TableCell>
                <TableCell>
                  {l.ultimo_contato
                    ? format(parseISO(l.ultimo_contato), 'dd/MM/yyyy HH:mm')
                    : 'Não informado'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
