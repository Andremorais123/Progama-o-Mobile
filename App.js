
/**
 * App.js - App de Controle Financeiro Simples (React Native)
 * Corrigido e preparado para uso como um único arquivo App.js.
 *
 * Principais correções:
 * - Garantia de que o campo `value` é sempre tratado corretamente (string no TextInput e convertido para número ao salvar).
 * - Validação do número (aceita vírgula como separador decimal).
 * - Evita chamadas a .toFixed em valores indefinidos.
 * - Conversão do valor ao carregar para edição (number -> string).
 * - Pequenas melhorias de layout (linha com título/valor) e exibição de saldo.
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';

const initialTransactions = [
  {
    id: '1',
    title: 'Salário',
    value: 2500,
    type: 'Entrada',
    description: 'Pagamento mensal do trabalho',
  },
  {
    id: '2',
    title: 'Supermercado',
    value: 350,
    type: 'Saída',
    description: 'Compras do mês',
  },
];

export default function App() {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [currentScreen, setCurrentScreen] = useState('list'); // 'list', 'details', 'add'
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [newTransaction, setNewTransaction] = useState({ id: '', title: '', value: '', type: '', description: '' });

  // Navegação entre telas
  const navigateTo = (screen, transaction = null) => {
    setCurrentScreen(screen);
    if (screen === 'details') {
      setSelectedTransaction(transaction);
    } else if (screen === 'add') {
      // Garante que value esteja como string no formulário
      if (transaction) {
        setNewTransaction({ ...transaction, value: transaction.value !== undefined ? String(transaction.value) : '' });
      } else {
        setNewTransaction({ id: '', title: '', value: '', type: '', description: '' });
      }
    }
  };

  // CRUD
  const addOrUpdateTransaction = () => {
    if (!newTransaction.title || newTransaction.value === '' || !newTransaction.type) {
      Alert.alert('Erro', 'Preencha pelo menos título, valor e tipo (Entrada ou Saída).');
      return;
    }

    // Aceita vírgula como separador decimal
    const parsedValue = parseFloat(String(newTransaction.value).replace(',', '.'));
    if (isNaN(parsedValue)) {
      Alert.alert('Erro', 'Valor inválido. Use número, ex: 123.45 ou 123,45');
      return;
    }

    const transactionWithNumber = { ...newTransaction, value: parsedValue };

    if (transactionWithNumber.id) {
      setTransactions(transactions.map(t => (t.id === transactionWithNumber.id ? transactionWithNumber : t)));
    } else {
      const newId = (transactions.length + 1).toString();
      setTransactions([...transactions, { ...transactionWithNumber, id: newId }]);
    }
    navigateTo('list');
  };

  const deleteTransaction = (transactionId) => {
    Alert.alert(
      'Confirmar exclusão',
      'Tem certeza que deseja excluir esta transação?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          onPress: () => {
            setTransactions(transactions.filter(t => t.id !== transactionId));
            navigateTo('list');
          },
        },
      ],
      { cancelable: false }
    );
  };

  // Calcula saldo (entradas - saídas)
  const getBalance = () => {
    return transactions.reduce((acc, t) => acc + (t.type === 'Entrada' ? Number(t.value) : -Math.abs(Number(t.value))), 0);
  };

  // LISTA
  const TransactionListScreen = () => {
    const balance = getBalance();
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Controle Financeiro</Text>

        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>Saldo:</Text>
          <Text style={[styles.balanceValue, balance >= 0 ? styles.income : styles.expense]}>
            R$ {balance.toFixed(2)}
          </Text>
        </View>

        <FlatList
          data={transactions}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => navigateTo('details', item)} style={styles.listItem}>
              <View style={styles.listRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listItemText}>{item.title}</Text>
                  <Text style={styles.smallText}>{item.type} • {item.description}</Text>
                </View>
                <Text style={[styles.valueText, item.type === 'Entrada' ? styles.income : styles.expense]}>
                  R$ {Number(item.value).toFixed(2)}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />

        <TouchableOpacity style={styles.addButton} onPress={() => navigateTo('add')}>
          <Text style={styles.buttonText}>Adicionar Transação</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // DETALHES
  const TransactionDetailsScreen = () => {
    if (!selectedTransaction) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Transação não encontrada</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => navigateTo('list')}>
            <Text style={styles.buttonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <ScrollView style={styles.container}>
        <Text style={styles.title}>{selectedTransaction.title}</Text>
        <Text style={styles.subtitle}>Valor:</Text>
        <Text style={styles.detailText}>R$ {Number(selectedTransaction.value).toFixed(2)}</Text>
        <Text style={styles.subtitle}>Tipo:</Text>
        <Text style={styles.detailText}>{selectedTransaction.type}</Text>
        <Text style={styles.subtitle}>Descrição:</Text>
        <Text style={styles.detailText}>{selectedTransaction.description}</Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={[styles.button, styles.editButton]} onPress={() => navigateTo('add', selectedTransaction)}>
            <Text style={styles.buttonText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.deleteButton]} onPress={() => deleteTransaction(selectedTransaction.id)}>
            <Text style={styles.buttonText}>Excluir</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.backButton} onPress={() => navigateTo('list')}>
          <Text style={styles.buttonText}>Voltar</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  // ADICIONAR/EDITAR
  const AddTransactionScreen = () => (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{newTransaction.id ? 'Editar Transação' : 'Adicionar Transação'}</Text>
      <TextInput
        style={styles.input}
        placeholder="Título"
        value={newTransaction.title}
        onChangeText={(text) => setNewTransaction({ ...newTransaction, title: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Valor (ex: 1234.56 ou 1234,56)"
        keyboardType="numeric"
        value={String(newTransaction.value)}
        onChangeText={(text) => setNewTransaction({ ...newTransaction, value: text })}
      />
      <TextInput
        style={styles.input}
        placeholder='Tipo ("Entrada" ou "Saída")'
        value={newTransaction.type}
        onChangeText={(text) => setNewTransaction({ ...newTransaction, type: text })}
      />
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Descrição"
        multiline
        value={newTransaction.description}
        onChangeText={(text) => setNewTransaction({ ...newTransaction, description: text })}
      />
      <TouchableOpacity style={styles.addButton} onPress={addOrUpdateTransaction}>
        <Text style={styles.buttonText}>{newTransaction.id ? 'Salvar Alterações' : 'Adicionar Transação'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.backButton} onPress={() => navigateTo('list')}>
        <Text style={styles.buttonText}>Voltar</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  // Renderização condicional da tela atual
  let screenComponent;
  switch (currentScreen) {
    case 'details':
      screenComponent = <TransactionDetailsScreen />;
      break;
    case 'add':
      screenComponent = <AddTransactionScreen />;
      break;
    case 'list':
    default:
      screenComponent = <TransactionListScreen />;
  }

  return screenComponent;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f8f8',
    marginTop: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 15,
    marginBottom: 5,
    color: '#555',
  },
  balanceContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  balanceLabel: {
    fontSize: 18,
    marginRight: 8,
    color: '#333',
  },
  balanceValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  listItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listItemText: {
    fontSize: 18,
    color: '#333',
  },
  smallText: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  valueText: {
    fontSize: 16,
    fontWeight: '700',
  },
  income: {
    color: '#2e7d32',
  },
  expense: {
    color: '#c62828',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  addButton: {
    backgroundColor: '#1976d2',
    padding: 15,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  backButton: {
    backgroundColor: '#757de8',
    padding: 12,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 12,
  },
  editButton: {
    backgroundColor: '#ffb300',
  },
  deleteButton: {
    backgroundColor: '#e53935',
  },
  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  detailText: {
    fontSize: 16,
    marginBottom: 8,
    color: '#444',
    lineHeight: 22,
  },
  input: {
    height: 50,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 100,
    paddingTop: 10,
  },
});
