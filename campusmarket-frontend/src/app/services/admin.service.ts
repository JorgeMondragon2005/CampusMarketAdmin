import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AdminService {
    private apiUrl = 'http://localhost:3000/api/admin';

    constructor(private http: HttpClient) { }

    private getHeaders() {
        const token = localStorage.getItem('token_utm');
        return { headers: { Authorization: `Bearer ${token}` } };
    }

    getUsers(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/users`, this.getHeaders());
    }

    getUserDetails(id: number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/users/${id}`, this.getHeaders());
    }

    getUserProducts(id: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/users/${id}/products`, this.getHeaders());
    }

    getUserPurchases(id: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/users/${id}/purchases`, this.getHeaders());
    }

    getUserSales(id: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/users/${id}/sales`, this.getHeaders());
    }

    getReports(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/reports`, this.getHeaders());
    }

    getRatings(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/ratings`, this.getHeaders());
    }

    getStats(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/stats`, this.getHeaders());
    }

    suspendUser(id: number): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/users/${id}/suspend`, {}, this.getHeaders());
    }

    deleteUser(id: number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/users/${id}`, this.getHeaders());
    }

    updateReportStatus(id: number, status: string): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/reports/${id}/status`, { status }, this.getHeaders());
    }

    deleteProduct(id: number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}/products/${id}`, this.getHeaders());
    }
}
