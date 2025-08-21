import React, { useEffect, useMemo, useState } from 'react';
import api from '../api';
import { Recipe } from '../types';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableContainer from '@mui/material/TableContainer';
import Paper from '@mui/material/Paper';
import Pagination from '@mui/material/Pagination';
import RatingStars from 'react-rating-stars-component';
import RecipeDrawer from './RecipeDrawer';
import Filters from './Filters';

export default function RecipeTable() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [searchParams, setSearchParams] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total, limit]);

  async function fetchPage() {
    setLoading(true);
    setError(null);
    try {
      if (Object.keys(searchParams).length) {
        const { data } = await api.get('/recipes/search', { params: searchParams });
        setRecipes(data.data);
        setTotal(data.data?.length || 0);
      } else {
        const { data } = await api.get('/recipes', { params: { page, limit } });
        setRecipes(data.data);
        setTotal(data.total);
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to fetch');
      setRecipes([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, searchParams]);

  return (
    <div>
      <Filters
        onSearch={(params) => {
          setSearchParams(params);
          setPage(1);
        }}
      />

      <div className="flex items-center gap-3 mb-2">
        <label className="text-sm text-gray-700">Results per page:</label>
        <select
          className="border rounded-xl p-2"
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
        >
          {[15, 20, 25, 30, 40, 50].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="p-6 text-center text-gray-600">Loading…</div>
      ) : error ? (
        <div className="p-6 text-center text-red-600">{error}</div>
      ) : recipes.length === 0 ? (
        <div className="p-6 text-center text-gray-600">No recipes found.</div>
      ) : (
        <>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Cuisine</TableCell>
                  <TableCell>Rating</TableCell>
                  <TableCell>Total Time</TableCell>
                  <TableCell>Serves</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recipes.map((r) => (
                  <TableRow
                    key={r.id}
                    hover
                    className="cursor-pointer"
                    onClick={() => setSelected(r)}
                  >
                    <TableCell className="max-w-[320px] truncate">
                      {r.title ?? '—'}
                    </TableCell>
                    <TableCell>{r.cuisine ?? '—'}</TableCell>
                    <TableCell>
                      <RatingStars value={Number(r.rating) || 0} edit={false} size={16} />
                    </TableCell>
                    <TableCell>{r.total_time ?? '—'} mins</TableCell>
                    <TableCell>{r.serves ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <div className="flex justify-center py-4">
            <Pagination
              count={pages}
              page={page}
              onChange={(_, p) => setPage(p)}
              siblingCount={1}
              boundaryCount={1}
            />
          </div>
        </>
      )}

      <RecipeDrawer recipe={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
