import { useEffect, useState, useRef } from "react";
import { fetchArtworks } from "../services/api";
import type { Artwork } from "../types/artwork";
import { DataTable, type DataTableSelectionMultipleChangeEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { OverlayPanel } from "primereact/overlaypanel";
import { InputNumber } from "primereact/inputnumber";
function ArtworkTable() {

    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(false);

    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRecords, setTotalRecords] = useState(0);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [selectedRows, setSelectedRows] = useState<unknown[]>([]);
    const [selectCount, setSelectCount] = useState<number | null>(null);
    const op = useRef<OverlayPanel>(null);

    useEffect(() => {
        async function loadData() {
            try {
                setLoading(true);
                const res = await fetchArtworks(page, rowsPerPage);
                setArtworks(res.data);
                setTotalRecords(res.pagination.total);
                const selected = res.data.filter(row => selectedIds.has(row.id));
                setSelectedRows(selected);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [page, rowsPerPage, selectedIds]);
    function handleCustomSelect() {
        if (!selectCount || selectCount <= 0) return;
        if (selectCount > artworks.length) {
            alert("Cannot select more rows than available on current page");
            return;
        }
        const rowsToSelect = artworks.slice(0, selectCount);
        const newIds = new Set(selectedIds);
        rowsToSelect.forEach(row => newIds.add(row.id));
        setSelectedIds(newIds);
        const selected = artworks.filter(row => newIds.has(row.id));
        setSelectedRows(selected);
        op.current?.hide();
        setSelectCount(null);
    }

    return (
        <div style={{ padding: "20px" }}>
            <h2>Artworks</h2>
            <Button
                label="Custom Select"
                icon="pi pi-check-square"
                onClick={(e) => op.current?.toggle(e)}
            />
            <OverlayPanel ref={op}>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <InputNumber
                        value={selectCount}
                        onValueChange={(e) => setSelectCount(e.value ?? null)}
                        placeholder="Enter count"
                        min={1}
                    />
                    <Button label="Apply" onClick={handleCustomSelect} />
                </div>
            </OverlayPanel>
            <DataTable
                value={artworks}
                loading={loading}
                paginator
                lazy
                rows={rowsPerPage}
                totalRecords={totalRecords}
                first={(page - 1) * rowsPerPage}
                onPage={(e) => {
                    setPage((e.page ?? 0) + 1)
                    setRowsPerPage(e.rows ?? 10)
                }}
                dataKey="id"
                selection={selectedRows}
                onSelectionChange={(e: DataTableSelectionMultipleChangeEvent<Artwork[]>) => {
                    const rows = e.value;
                    const newIds = new Set(selectedIds);
                    rows.forEach(row => newIds.add(row.id));
                    artworks.forEach(row => {
                        if (!rows.some(r => r.id === row.id)) {
                            newIds.delete(row.id);
                        }
                    });
                    setSelectedIds(newIds);
                }}
            >
                <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
                <Column field="title" header="Title" />
                <Column field="place_of_origin" header="Origin" />
                <Column field="artist_display" header="Artist" />
                <Column field="inscriptions" header="Inscriptions" />
                <Column field="date_start" header="Start Year" />
                <Column field="date_end" header="End Year" />
            </DataTable>
        </div >
    );
}

export default ArtworkTable