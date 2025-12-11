import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listKnowledge } from "../../api/knowledge";
import Input from "../common/Input";
import Button from "../common/Button";
import Skeleton from "../common/Skeleton";
import KnowledgeFormModal from "./KnowledgeFormModal";

export default function KnowledgePanel({ usedKnowledge }) {
  const [query, setQuery] = useState("");
  const [showModal, setShowModal] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["knowledge", query],
    queryFn: () => listKnowledge(query),
  });

  const usedTitles = new Set((usedKnowledge || []).map((k) => k.title));

  return (
    <div className="h-100 d-flex flex-column">
      <div className="d-flex justify-content-between align-items-center border-bottom px-3 py-2">
        <span className="fw-semibold small">Knowledge base</span>
        <Button
          className="btn-sm"
          onClick={() => setShowModal(true)}
        >
          Add
        </Button>
      </div>

      <div className="px-3 pt-2 pb-3 d-flex flex-column gap-2 panel-scroll">
        <Input
          label={null}
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {isLoading ? (
          <div className="d-flex flex-column gap-2">
            <Skeleton className="w-100" />
            <Skeleton className="w-75" />
          </div>
        ) : data && data.length > 0 ? (
          <ul className="list-unstyled small mb-0">
            {data.map((k) => (
              <li
                key={k.id}
                className={`border rounded p-2 mb-2 ${
                  usedTitles.has(k.title)
                    ? "border-success bg-success bg-opacity-10"
                    : "border-light"
                }`}
              >
                <div className="fw-semibold">{k.title}</div>
                <div className="text-muted small">
                  {k.content}
                </div>
                {k.tags?.length ? (
                  <div className="mt-1 d-flex flex-wrap gap-1">
                    {k.tags.map((t) => (
                      <span
                        key={t}
                        className="badge bg-light text-muted border"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted small mb-0">No documents yet.</p>
        )}
      </div>

      {showModal && (
        <KnowledgeFormModal onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}
